#!/usr/bin/env bash
# The data to try the app by hand, on a stack already started (`pnpm qa:up`): an account that is ready. A feature that
# needs more data adds it here.
set -euo pipefail

email=ada@example.com
password=fictional-password

account() {
    local output
    if ! output=$(docker exec museflow-e2e-app-1 museflow users create --email "$1" --password "$password" 2>&1); then
        # Left by an earlier run
        [[ $output == *"already exists"* ]] || { echo "$output" >&2; exit 1; }
    fi
}

account "$email"
# An account whose AI budget is used up: 0 a week is used up from the start. The others have the stack's default.
account grace@example.com
docker exec museflow-e2e-app-1 museflow llm budget set --email grace@example.com --period week --amount 0 >/dev/null

cat <<EOF

  The app      http://127.0.0.1:3000
  Log in       $email / $password
  Used up      grace@example.com / $password
  Its emails   http://127.0.0.1:8035

EOF
