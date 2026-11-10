#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
remote=che@185.14.187.65
site=blank.cherenkevich.com
root="/var/www/$site"

npm ci
npm run build

# Upload to an unserved directory, then switch the live symlink atomically.
release=$(ssh -o BatchMode=yes "$remote" "mktemp -d '$root/releases/release.XXXXXXXX'")
rsync -az -e 'ssh -o BatchMode=yes' dist/ "$remote:$release/"
ssh -o BatchMode=yes "$remote" bash -s -- "$root" "$release" "$site" <<'REMOTE'
set -euo pipefail
root=$1
release=$2
site=$3
exec 9>"$root/deploy.lock"
flock 9

test -s "$release/index.html"
chmod -R a+rX "$release"
previous=$(readlink "$root/current" || true)
next="$release.next"
ln -s "$release" "$next"
mv -Tf "$next" "$root/current"

if ! curl -fsS --max-time 15 --resolve "$site:443:127.0.0.1" \
  "https://$site/" | cmp -s - "$release/index.html"; then
  if [[ -n "$previous" ]]; then
    ln -s "$previous" "$next"
    mv -Tf "$next" "$root/current"
  else
    rm "$root/current"
  fi
  echo "HTTPS verification failed. The release was rolled back." >&2
  exit 1
fi
REMOTE

echo "Deployed https://$site/"
