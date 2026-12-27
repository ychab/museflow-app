#!/usr/bin/env bash
# Fail when the generated code is not what api/BACKEND_SHA and api/openapi.json give: a hand edit, or a new SHA without
# its sync. Offline: it generates a second time, aside, and compares.
set -euo pipefail

# Under node_modules/, so that the copy finds the dependencies.
copy=node_modules/.tmp/api-check
rm -rf "$copy"
mkdir -p "$copy/src/api"
cp -r api orval.config.ts package.json tsconfig*.json "$copy"
cp src/api/*.ts "$copy/src/api"

if ! output=$(cd "$copy" && pnpm exec orval 2>&1); then
    echo "$output" >&2
    exit 1
fi

for generated in src/api/generated tests/unit/api/generated; do
    if ! diff --recursive --brief "$copy/$generated" "$generated"; then
        echo "The generated API code differs from its schema: run \`pnpm api:sync\`, never edit it." >&2
        exit 1
    fi
done
