#!/usr/bin/env bash
# Print, for each reviewer the change needs, the files it reads: ./scripts/reviewers.sh [base]. A rule, not a judgement:
# the same diff always calls the same reviewers. Only what is committed counts.
set -euo pipefail

base=${1:-origin/main}
# On its own line: a wrong base must stop the script, not pass for a change that needs nobody
changed=$(git diff --name-only --diff-filter=d "$base...HEAD")

declare -A files
while IFS= read -r file; do
    case $file in
        # Generated, or checked by the command that writes it
        "" | src/api/generated/* | tests/unit/api/generated/* | *.gen.ts | api/openapi.json) continue ;;
        # Every source runs in the browser, beside the tokens. The tests are read against it, and the docs too
        src/*) for reviewer in architecture security test docs; do files[$reviewer]+=" $file"; done ;;
        # Before the tests: tests/AGENTS.md is a page, not a test
        *.md) files[docs]+=" $file" ;;
        tests/*) files[test]+=" $file" ;;
        # The menu of the site is in it
        website/astro.config.mjs) for reviewer in architecture security docs; do files[$reviewer]+=" $file"; done ;;
        # The tools, the dependencies, the workflows, the headers, the page
        *) for reviewer in architecture security; do files[$reviewer]+=" $file"; done ;;
    esac
    case $file in
        src/*.tsx | src/*.css | src/i18n/locales/* | index.html) files[ux]+=" $file" ;;
    esac
done <<<"$changed"

echo "base: $base"
for reviewer in architecture security test ux docs; do
    [[ -z ${files[$reviewer]:-} ]] || echo "$reviewer-reviewer:${files[$reviewer]}"
done
