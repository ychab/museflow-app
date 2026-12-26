#!/usr/bin/env bash
# Run a make target of the backend at the commit named by api/BACKEND_SHA: ./scripts/backend.sh e2e-up
#
# The code is a copy of its own, taken from GitHub, in an ignored folder: never the developer's clone, whose branch and
# .env would change what the tests run against. Its e2e targets use the compose project `museflow-e2e`, apart from the
# development stack.
set -euo pipefail

sha=$(<api/BACKEND_SHA)
backend=.cache/museflow

if [[ $(git -C "$backend" rev-parse --verify --quiet HEAD 2>/dev/null) != "$sha" || ! -e $backend/.git ]]; then
    rm -rf "$backend"
    git init --quiet "$backend"
    git -C "$backend" fetch --quiet --depth 1 https://github.com/ychab/museflow.git "$sha"
    git -C "$backend" -c advice.detachedHead=false checkout --quiet FETCH_HEAD
fi

# The client and the stack must come from the same commit.
if ! cmp --silent "$backend/openapi.json" api/openapi.json; then
    echo "api/openapi.json is not the schema of $sha: run \`make api-sync\`." >&2
    exit 1
fi

exec make --no-print-directory -C "$backend" "$@" \
    E2E_COMPOSE="docker compose -p museflow-e2e -f docker-compose.yml -f e2e/compose.yml -f ../../tests/e2e/compose.yml"
