#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
remote=che@185.14.187.65
site=blank.cherenkevich.com
root="/var/www/$site"
live="$root/live"

npm run docs:check
npm ci
npm run build
npm run build-storybook

# Sync one tree so the frontend and Storybook share a single locked transfer.
mkdir -p .tmp
bundle=$(mktemp -d "$PWD/.tmp/deploy.XXXXXXXX")
trap 'rm -rf "$bundle"' EXIT
chmod 755 "$bundle"
cp -R dist/. "$bundle/"
mkdir "$bundle/storybook"
cp -R storybook-static/. "$bundle/storybook/"

entry_points=(
  index.html storybook/index.html storybook/iframe.html storybook/index.json
  storybook/sb-manager/globals-runtime.js storybook/sb-manager/runtime.js
  storybook/sb-addons/common-manager-bundle.js
)
for file in "${entry_points[@]}"; do
  test -s "$bundle/$file"
done

# The API and its state live outside the public tree synchronized below.
rsync -rc -e 'ssh -o BatchMode=yes' src/tools/primitives/primitives-api.php "$remote:$root/primitivo/primitivo-api.php"
rsync -rc -e 'ssh -o BatchMode=yes' src/tools/themes/color-roles.json "$remote:$root/primitivo/"

# Compare content because build output timestamps change on every build.
# Finish transferring updates before replacing files or removing stale output.
rsync -rczp --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r --delay-updates --delete-delay --itemize-changes \
  -e 'ssh -o BatchMode=yes' \
  --rsync-path="test '$root/current' -ef '$live' && flock '$root/deploy.lock' rsync" \
  "$bundle/" "$remote:$live/"

check_file() {
  curl -fsS --compressed --max-time 45 "https://$site/$1" | cmp -s - "$bundle/$2"
}

if ! check_file "" index.html || ! check_file storybook/ storybook/index.html; then
  echo "HTTPS verification failed. Check the live output and rerun deployment." >&2
  exit 1
fi
for file in "${entry_points[@]:2}"; do
  if ! check_file "$file" "$file"; then
    echo "HTTPS verification failed for $file." >&2
    exit 1
  fi
done

echo "Deployed https://$site/"
echo "Deployed https://$site/storybook/"
