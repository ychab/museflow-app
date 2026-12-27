#!/usr/bin/env bash
# Start the backend's offline stack, run the browser tests against it, and stop it whatever happens.
# KEEP_STACK=1 leaves it running, to run the tests again at once: `pnpm backend:down` stops it.
set -euo pipefail

stop() {
    [[ -n ${KEEP_STACK:-} ]] || ./scripts/backend.sh e2e-down
}
trap stop EXIT

./scripts/backend.sh e2e-up
rm -f coverage/raw/e2e-*.json
pnpm exec playwright test "$@"
