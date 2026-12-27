#!/usr/bin/env bash
# The data to try the app by hand, on a stack already started (`pnpm try:up`): an account that is ready. A feature that
# needs more data adds it here.
set -euo pipefail

email=ada@example.com
password=fictional-password

if ! output=$(docker exec museflow-e2e-app-1 museflow users create --email "$email" --password "$password" 2>&1); then
    # Left by an earlier run
    [[ $output == *"already exists"* ]] || { echo "$output" >&2; exit 1; }
fi

cat <<EOF

  The app      http://127.0.0.1:3000
  Log in       $email / $password
  Its emails   http://127.0.0.1:8035

EOF
