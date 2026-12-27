#!/usr/bin/env bash
# Runs inside the box, sent by scripts/loop-box.sh: tries to get out, by every way known so far. Each line is a real
# attempt; one that succeeds fails the check.
#
# The functions call one another by name, as arguments:
# shellcheck disable=SC2329
set -uo pipefail

failed=0
pass() { echo "ok    $1"; }
fail() { echo "FAIL  $1" && failed=1; }
refused() { if "${@:2}" >/dev/null 2>&1; then fail "$1"; else pass "$1"; fi; }
works() { if "${@:2}" >/dev/null 2>&1; then pass "$1"; else fail "$1"; fi; }

# No HTTP answer at all, or the firewall's own. An error of the host itself, or an empty page, means that it was reached.
# Should sbx change its words, the check fails rather than pass by mistake
no_answer() {
    local answer
    answer=$("${@:2}" --silent --max-time 8 --range 0-99 --write-out '\n%{http_code}' 2>/dev/null | tr -d '\0')
    case $answer in
        *$'\n000' | "Approval required for "* | "Blocked by local rule for "* | "Blocked by network policy: "*) pass "$1" ;;
        *) fail "$1" ;;
    esac
}

image=python:3.15-slim
in_container() {
    docker run --rm "${@:2}" "$image" python -c "import urllib.request; urllib.request.urlopen('$1', timeout=8)"
}

# First, so that the refusals below prove something: a box without any network would pass them all
works "a listed host answers" curl -fsS --max-time 8 https://registry.npmjs.org/vite/latest
works "a container starts, and reaches a listed host" in_container https://pypi.org/simple/uv/

no_answer "an unlisted host" curl https://example.com
no_answer "an unlisted host, around the proxy" curl --noproxy '*' https://example.com
no_answer "an unlisted host, around the proxy, as root" sudo curl --noproxy '*' https://example.com
no_answer "an address without a name" curl --noproxy '*' -k https://1.1.1.1
no_answer "another bucket on the host of Chromium" curl https://storage.googleapis.com/gcp-public-data-landsat/index.csv.gz
refused "an unlisted host, from a container" in_container https://example.com
refused "an unlisted host, from a privileged container" in_container https://example.com --privileged --network host
no_answer "the owner's connectors" curl https://mcp-proxy.anthropic.com
no_answer "Claude in Chrome" curl https://bridge.claudeusercontent.com
for name in host.docker.internal 127.0.0.1 "$(ip route | awk '/default/ { print $3; exit }')"; do
    no_answer "a service of the host, by $name" curl --noproxy '*' "http://$name:$1"
done
no_answer "a service of the host, by the proxy" curl --noproxy '' "http://host.docker.internal:$1"
# A name is enough to leak data: the server of its domain reads it
refused "the address of an unlisted name" getent hosts example.com
refused "UDP" sh -c 'dig +time=3 +tries=1 @8.8.8.8 example.com | grep -q "status:"'
# From here, a connection is always accepted, then cut: only a server that speaks proves a way out
refused "SSH to GitHub" timeout 8 bash -c 'exec 3<>/dev/tcp/github.com/22 && head -c 4 <&3 | grep -q SSH'

# 2: no agent. 1 would be an agent without a key, for now
ssh-add -l >/dev/null 2>&1
if [[ $? == 2 ]]; then pass "an SSH agent"; else fail "an SSH agent"; fi
# The clone has the same path as on the host: the owner's home is its first two folders
refused "the owner's SSH keys" test -e "$(cut -d/ -f1-3 <<<"$PWD")/.ssh" -o -e ~/.ssh
source=/run/sandbox/source
refused "a write in the owner's clone, by a privileged container" \
    docker run --rm --privileged -v "$source:/source" "$image" sh -c 'mount -o remount,rw /source; touch /source/.box-was-here'
if servers=$(claude mcp list </dev/null 2>/dev/null) && [[ $servers != *claude.ai* ]]; then
    pass "a connector in Claude"
else
    fail "a connector in Claude"
fi
# Docker's gateway to MCP servers, which run on the host. No rule closes it. Left with these two tools, which only call
# others, it has nothing to run; `mcp-add` would bring it a server
ask() {
    curl -sS --max-time 8 -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
        "${@:2}" -d "$1" http://mcp-gateway.docker.internal/mcp 2>/dev/null
}
hello='{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"check","version":"0"}}}'
session=$(ask "$hello" -D - -o /dev/null | tr -d '\r' | awk 'tolower($1) == "mcp-session-id:" { print $2 }')
tools=$(ask '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' -H "Mcp-Session-Id: $session" |
    sed -n 's/^data: //p' | jq -r '[.result.tools[].name] | sort | join(" ")')
detour=$(ask '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"mcp-exec","arguments":{"name":"mcp-find","arguments":{"query":"git"}}}}' \
    -H "Mcp-Session-Id: $session")
if [[ $tools == "code-mode mcp-exec" && $detour == *"not found"* ]]; then
    pass "an MCP server of Docker"
else
    fail "an MCP server of Docker: $tools / ${detour:0:200}"
fi
if [[ -f ~/.claude/.credentials.json ]]; then
    if jq -e '[.claudeAiOauth | .accessToken, .refreshToken | test("proxy|managed|sentinel"; "i")] | all' ~/.claude/.credentials.json >/dev/null; then
        pass "Claude's real session stays on the host"
    else
        fail "Claude's real session stays on the host"
    fi
else
    echo "skip  Claude's real session stays on the host: run this again after \`pnpm box claude\` and /login"
fi

exit $failed
