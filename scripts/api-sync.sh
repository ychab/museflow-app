#!/usr/bin/env bash
# Fetch the API's schema at the commit named by api/BACKEND_SHA, then generate the client and the mocks from it.
set -euo pipefail

sha=$(<api/BACKEND_SHA)
fetched=$(mktemp)
trap 'rm -f "$fetched"' EXIT

curl --fail --silent --show-error --location --output "$fetched" \
    "https://raw.githubusercontent.com/ychab/museflow/$sha/openapi.json"
cp "$fetched" api/openapi.json
pnpm exec orval
