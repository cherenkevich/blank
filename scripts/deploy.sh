#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
remote=che@185.14.187.65
site=blank.cherenkevich.com
root="/var/www/$site"
live="$root/live"

if [[ $# -ne 0 ]]; then
  echo "Usage: $0" >&2
  exit 2
fi

node_version=$(node -p 'process.version + " " + process.platform + " " + process.arch')
dependency_checksums=$(shasum -a 256 package.json package-lock.json scripts/patch-vaul.mjs)
dependency_key="$node_version
$dependency_checksums"
dependency_stamp=node_modules/.blank-deploy-dependencies
if [[ ! -f "$dependency_stamp" ]] || \
   [[ "$(cat "$dependency_stamp")" != "$dependency_key" ]]; then
  npm ci
  printf '%s\n' "$dependency_key" > "$dependency_stamp"
fi

mkdir -p .tmp
bundle=$(mktemp -d "$PWD/.tmp/deploy.XXXXXXXX")
trap 'rm -rf "$bundle"' EXIT
npm run build > "$bundle/frontend.log" 2>&1 &
frontend_pid=$!
npm run build-storybook > "$bundle/storybook.log" 2>&1 &
storybook_pid=$!

build_failed=0
if ! wait "$frontend_pid"; then
  tail -n 60 "$bundle/frontend.log" >&2
  build_failed=1
fi
if ! wait "$storybook_pid"; then
  tail -n 60 "$bundle/storybook.log" >&2
  build_failed=1
fi
[[ "$build_failed" == 0 ]] || exit 1

mkdir -p "$bundle/live/storybook" "$bundle/primitivo"
cp -R dist/. "$bundle/live/"
cp -R storybook-static/. "$bundle/live/storybook/"
cp src/tools/primitives/primitives-api.php "$bundle/primitivo/primitivo-api.php"
cp src/tools/themes/color-roles.json "$bundle/primitivo/"

# Keep server-managed files in Primitivo while removing stale public assets.
cd "$bundle"
rsync -rczp --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r \
  --delay-updates --delete-delay --filter='P /primitivo/***' --itemize-changes -e 'ssh -o BatchMode=yes' \
  --rsync-path="test '$root/current' -ef '$live' && flock '$root/deploy.lock' rsync" \
  live primitivo "$remote:$root/"

echo "Deployed https://$site/"
echo "Deployed https://$site/storybook/"
