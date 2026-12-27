#!/usr/bin/env bash
# Runs inside the box, sent by scripts/loop-box.sh: the tools the project needs. Safe to run again.
set -euo pipefail

git config --global user.name "$1"
git config --global user.email "$2"
# The owner's clone, mounted read-only: his branches arrive without the network, and nothing is pushed from here
git remote set-url origin /run/sandbox/source

# pnpm as a single binary: the box has no Node.js, which pnpm then installs at the version of package.json
version=$(jq -r '.packageManager | sub("^pnpm@"; "")' package.json)
if [[ $(pnpm --version 2>/dev/null) != "$version" ]]; then
    release=$(curl -fsS "https://registry.npmjs.org/@pnpm/exe.linux-x64/$version")
    download=$(mktemp -d)
    trap 'rm -rf "$download"' EXIT
    curl -fsS -o "$download/pnpm.tgz" "$(jq -r .dist.tarball <<<"$release")"
    [[ sha512-$(openssl dgst -sha512 -binary "$download/pnpm.tgz" | base64 -w0) == "$(jq -r .dist.integrity <<<"$release")" ]] ||
        { echo "pnpm $version: the download is not the published one" >&2 && exit 1; }
    tar -xzf "$download/pnpm.tgz" -C "$download"
    install -D "$download/package/pnpm" ~/.local/bin/pnpm
fi

# Node.js needs it, and this Debian comes without
if ! grep -q libatomic <<<"$(ldconfig -p)"; then
    sudo apt-get update -qq
    sudo apt-get install -y -qq --no-install-recommends libatomic1 >/dev/null
fi
pnpm install --frozen-lockfile
# Its system libraries take a while: once per version of Playwright
playwright=$(pnpm exec playwright --version)
if [[ $(cat ~/.cache/playwright-ready 2>/dev/null) != "$playwright" ]]; then
    pnpm exec playwright install --with-deps chromium >/dev/null
    echo "$playwright" >~/.cache/playwright-ready
fi
echo "The box is ready: $(pnpm exec node --version), pnpm $version, $playwright"
