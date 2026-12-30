#!/usr/bin/env bash
# The box of the loop: a micro-VM with its own Docker, on a private clone of this repository (ADR 0021).
#
#   pnpm box up           create it, or start it, with the rules of scripts/loop-hosts.txt
#   pnpm box check        try to get out of it: fails if a wall is missing
#   pnpm box run <cmd>    run a command in it, from the clone
#   pnpm box fetch        bring its branches here, as sandbox-museflow-loop/<branch>
#   pnpm box claude       open Claude in it (the first time, `/login`)
#   pnpm box down         stop it, and keep everything
#   pnpm box destroy      delete it, with the commits nobody fetched
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

box=museflow-loop
hosts=scripts/loop-hosts.txt
# sbx opens these two by default, for every sandbox of the machine. The first would let the box push as the owner, the
# second open any URL in his browser, out of reach of the network rules.
host_doors=(ssh.agentForwardingEnabled browser.enabled)

exists() { sbx ls --json | jq -e --arg box "$box" 'any(.. | objects; .name? == $box)' >/dev/null; }

closed() { [[ $(sbx settings get --json "$1" | jq .value) == false ]]; }

close_host_doors() {
    local changed='' door
    for door in "${host_doors[@]}"; do
        closed "$door" && continue
        sbx settings set "$door" false
        changed=yes
    done
    [[ -z $changed ]] || sbx daemon restart
}

# The network rules in force, written as in the file: "<id> <verb> <target>". One wider than the file can say (UDP, another
# method than a read) gets a verb of its own, which matches nothing there.
rules() {
    sbx policy ls "$box" --json | jq -r --arg only "${1:-}" '.rules[]
        | select(.status == "active" and (.resource_type | startswith("filesystem") | not))
        | select($only == "" or (.editable and .scope == $only))
        | .id + " " + (
            if .decision == "deny" then "deny " + .resources[]
            elif .resource_type == "http" then
                (if (.methods // [] | sort) == ["GET", "HEAD"] then "read " else "write " end) + (.http_targets[] | .host + .path)
            elif .actions == ["net:connect:tcp"] then "allow " + .resources[]
            else "wide " + .resources[] end)'
}

listed() { awk '$1 ~ /^(allow|read|deny)$/ { print $1, $2 }' "$hosts" | sort -u; }

# Brings the rules of the box to those of the file. What does not change is never lifted: a door closed by `deny` would be
# open meanwhile. The rules belong to this box alone, and go with it.
apply_hosts() {
    local current id verb target
    current=$(rules "sandbox:$box")
    while read -r verb target; do
        case $verb in
            allow | deny) sbx policy "$verb" network --sandbox "$box" "$target" >/dev/null ;;
            read) sbx policy allow network --sandbox "$box" "${target%%/*}" --method GET,HEAD --path "/${target#*/}" >/dev/null ;;
        esac
    done < <(comm -23 <(listed) <(cut -d' ' -f2- <<<"$current" | sort -u))
    while read -r id verb target; do
        [[ -z $id ]] || grep -qxF "$verb $target" <(listed) ||
            sbx policy rm network --force --sandbox "$box" --id "$id" >/dev/null
    done <<<"$current"
}

up() {
    local unknown
    unknown=$(awk 'NF && $1 !~ /^(#.*|allow|read|kit|deny)$/' "$hosts")
    [[ -z $unknown ]] || { echo "$hosts: unknown rule '$unknown'" >&2 && exit 1; }
    # Without a global policy sbx asks a question. An existing one is the owner's: `check` judges its effect
    sbx policy ls >/dev/null 2>&1 || sbx policy init deny-all
    close_host_doors
    if ! exists; then
        # The connectors are off for Claude here, and for anything else by the network rules. `--static-mcp none`: the
        # agent could otherwise add an MCP server of Docker's catalogue, which may run on the host
        DOCKER_SANDBOXES_ROOT_SIZE=12g sbx create --clone --name "$box" --cpus 8 --memory 10g --skills off --static-mcp none \
            -e ENABLE_CLAUDEAI_MCP_SERVERS=false -e CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1 claude .
    fi
    apply_hosts
    sbx exec -i -w "$PWD" "$box" bash -s -- "$(git config user.name)" "$(git config user.email)" \
        "$(git remote get-url origin)" <scripts/loop-box-setup.sh
}

check() {
    local door current extra missing
    for door in "${host_doors[@]}"; do
        closed "$door" || { echo "sbx opens $door to every sandbox: \`pnpm box up\` closes it" >&2 && exit 1; }
    done

    # On its own line: a listing that fails must stop the script, not pass for a box without any opening
    current=$(rules)
    current=$(cut -d' ' -f2- <<<"$current" | sort -u)
    missing=$(comm -23 <(listed) <(echo "$current"))
    [[ -z $missing ]] || { echo "In $hosts, and not applied: \`pnpm box up\`"$'\n'"$missing" >&2 && exit 1; }
    extra=$(grep -v '^deny ' <<<"$current" |
        comm -23 - <(awk '$1 ~ /^(allow|kit|deny)$/ { print "allow", $2 } $1 == "read" { print $1, $2 }' "$hosts" | sort -u))
    [[ -z $extra ]] || { echo "Open, and not in $hosts:"$'\n'"$extra" >&2 && exit 1; }

    # A service of the host, as its databases are: on the loopback only. The box tries to reach it
    local port=38917
    # Kept away from the terminal, and waited for: Node.js resets it when it dies, under the shell of the owner
    pnpm exec node -e "require('http').createServer((_, answer) => answer.end('host')).listen($port, '127.0.0.1')" \
        </dev/null >/dev/null 2>&1 &
    # shellcheck disable=SC2064 # its number, now
    trap "kill $!; wait $! || true" EXIT
    curl -fs --retry 5 --retry-connrefused -o /dev/null "http://127.0.0.1:$port"
    # Sent from here: a script kept in the box could have been changed there
    sbx exec -i -w "$PWD" "$box" bash -s -- "$port" <scripts/loop-box-check.sh
}

# sbx offers this remote only while the box runs
fetch() {
    sbx exec "$box" true
    # A branch deleted there is a merged one: it goes from here too,
    # and no tag comes: git would read `wave/0` as the tag of that name rather than the branch
    git fetch --prune --no-tags "sandbox-$box"
}

# Its box can't change nor stop under a ticket, nor between two. The loop holds the locks while it runs, and passes
refuse_while_ticket_runs() {
    local lock
    [[ -z ${IN_LOOP:-} ]] || return 0
    for lock in .logs/loop/lock .logs/loop/all.lock; do
        [[ ! -f $lock ]] || flock --nonblock "$lock" true ||
            { echo "A ticket runs in the box (\`pnpm loop status\`): stop it first" >&2 && exit 1; }
    done
}

command=${1:-}
shift || true
[[ ! $command =~ ^(up|down|destroy)$ ]] || refuse_while_ticket_runs
case $command in
    up | check | fetch) "$command" ;;
    run) sbx exec -w "$PWD" "$box" "$@" ;;
    claude) sbx run --name "$box" ;;
    down) sbx stop "$box" ;;
    # Asks for a confirmation
    destroy) sbx rm "$box" ;;
    *) sed -n '2,/^set/{/^#/s/^# \{0,1\}//p}' "$0" && exit 1 ;;
esac
