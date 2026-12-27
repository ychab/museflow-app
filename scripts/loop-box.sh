#!/usr/bin/env bash
# The box of the loop: a micro-VM with its own Docker, on a private clone of this repository (ADR 0021).
#
#   pnpm box up           create it, or start it, with the rules of scripts/loop-hosts.txt
#   pnpm box check        try to get out of it: fails if a wall is missing
#   pnpm box run <cmd>    run a command in it, from the clone
#   pnpm box claude       open Claude in it (the first time, `/login`)
#   pnpm box down         stop it, and keep everything
#   pnpm box destroy      delete it, with the commits nobody fetched
#
# What it commits is read from here: `git fetch sandbox-museflow-loop`.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

box=museflow-loop
hosts=scripts/loop-hosts.txt

exists() { sbx ls --json | jq -e --arg box "$box" 'any(.. | objects; .name? == $box)' >/dev/null; }

# sbx opens these two by default, for every sandbox of the machine. The first would let the box push as the owner, the
# second open any URL in his browser, out of reach of the network rules.
close_host_doors() {
    local changed='' setting
    for setting in ssh.agentForwardingEnabled browser.enabled; do
        [[ $(sbx settings get --json "$setting" | jq .value) == false ]] && continue
        sbx settings set "$setting" false
        changed=yes
    done
    [[ -z $changed ]] || sbx daemon restart
}

# The rules of the file replace the former ones. They belong to this box alone, and go with it.
apply_hosts() {
    local id verb target
    for id in $(sbx policy ls "$box" --json |
        jq -r --arg scope "sandbox:$box" '.rules[] | select(.scope == $scope and .editable) | .id' | sort -u); do
        sbx policy rm network --force --sandbox "$box" --id "$id" >/dev/null
    done
    while read -r verb target; do
        case $verb in
            '' | '#'* | kit) ;;
            allow | deny) sbx policy "$verb" network --sandbox "$box" "$target" >/dev/null ;;
            read) sbx policy allow network --sandbox "$box" "${target%%/*}" --method GET,HEAD --path "/${target#*/}" >/dev/null ;;
            *) echo "$hosts: unknown rule '$verb $target'" >&2 && exit 1 ;;
        esac
    done <"$hosts"
}

up() {
    # Without a global policy sbx asks a question. An existing one is the owner's: `check` judges its effect
    sbx policy ls >/dev/null 2>&1 || sbx policy init deny-all
    close_host_doors
    if ! exists; then
        # The connectors are off for Claude here, and for anything else by the network rules
        DOCKER_SANDBOXES_ROOT_SIZE=12g sbx create --clone --name "$box" --cpus 8 --memory 10g --skills off \
            -e ENABLE_CLAUDEAI_MCP_SERVERS=false -e CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1 claude .
    fi
    apply_hosts
    sbx exec -i -w "$PWD" "$box" bash -s -- "$(git config user.name)" "$(git config user.email)" <scripts/loop-box-setup.sh
}

# What the box may reach, one rule per line, written as in the file
opened() {
    sbx policy ls "$box" --json | jq -r '.rules[]
        | select(.decision == "allow" and .status == "active" and (.resource_type | startswith("filesystem") | not))
        | (.methods // [] | map(select(. != "GET" and . != "HEAD") + " ") | add // "") as $writes
        | if .http_targets then .http_targets[] | $writes + .host + .path else .resources[] end' | sort -u
}

check() {
    local listed extra
    listed=$(awk '$1 ~ /^(allow|read|kit|deny)$/ { print $2 }' "$hosts" | sort -u)
    extra=$(comm -13 <(echo "$listed") <(opened))
    [[ -z $extra ]] || { echo "Open, and not in $hosts:"$'\n'"$extra" >&2 && exit 1; }
    # Sent from here: a script kept in the box could have been changed there
    sbx exec -i -w "$PWD" "$box" bash -s <scripts/loop-box-check.sh
}

command=${1:-}
shift || true
case $command in
    up | check) "$command" ;;
    run) sbx exec -w "$PWD" "$box" "$@" ;;
    claude) sbx run --name "$box" ;;
    down) sbx stop "$box" ;;
    # Asks for a confirmation
    destroy) sbx rm "$box" ;;
    *) sed -n '2,/^set/{/^#/s/^# \{0,1\}//p}' "$0" && exit 1 ;;
esac
