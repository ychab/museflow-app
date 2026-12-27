#!/usr/bin/env bash
# Try the app by hand on the backend's offline stack, with an account that is ready. Ctrl+C stops the app and leaves the
# stack with its data: `make e2e-down` drops both.
set -euo pipefail

email=ada@example.com
password=fictional-password

./scripts/backend.sh e2e-up

if ! output=$(docker exec museflow-e2e-app-1 museflow users create --email "$email" --password "$password" 2>&1); then
    # Left by an earlier `make demo`
    [[ $output == *"already exists"* ]] || { echo "$output" >&2; exit 1; }
fi

cat <<EOF

  The app      http://127.0.0.1:3000
  Log in       $email / $password
  Its emails   http://127.0.0.1:8035

EOF

VITE_API_URL=http://127.0.0.1:8010 exec pnpm exec vite
