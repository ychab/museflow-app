#!/usr/bin/env bash
# PostToolUse hook: format and lint each file Claude edits, and feed the remaining errors back to Claude.
set -euo pipefail

file_path=$(jq -r '.tool_input.file_path // empty')
cd "$CLAUDE_PROJECT_DIR"

case "$file_path" in
    *.gen.ts | */generated/*) echo "$file_path is generated: change its source and run the command that writes it." >&2; exit 2 ;;
    "$CLAUDE_PROJECT_DIR"/src/* | "$CLAUDE_PROJECT_DIR"/tests/* | "$CLAUDE_PROJECT_DIR"/*.config.ts) ;;
    *) exit 0 ;;
esac

# The file may be deleted, or of a kind the tools do not know.
[[ -f $file_path ]] || exit 0
pnpm exec oxfmt --no-error-on-unmatched-pattern "$file_path" >/dev/null

case "$file_path" in *.ts | *.tsx) ;; *) exit 0 ;; esac

# An import added in one edit and used in the next is unused in between: left to `pnpm check`.
if ! errors=$(pnpm exec oxlint --allow no-unused-vars "$file_path" 2>&1); then
    echo "$errors" >&2
    exit 2
fi
