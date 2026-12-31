#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
remote=che@185.14.187.65
site=blank.cherenkevich.com
root="/var/www/$site"
live="$root/live"

mode=${1:-default}
if [[ $# -gt 1 || ! "$mode" =~ ^(default|all|storybook|icons)$ ]]; then
  echo "Usage: $0 [all|storybook|icons]" >&2
  exit 2
fi

remote_rsync="test '$root/current' -ef '$live' && flock '$root/deploy.lock' rsync"
rsync_options=(-rczp --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r
  --delay-updates --delete-delay --itemize-changes -e 'ssh -o BatchMode=yes')
static_directories=(icons flags payments fonts)
if [[ "$mode" == icons ]]; then
  for target in "$live/icons/" "$live/storybook/icons/"; do
    rsync "${rsync_options[@]}" --rsync-path="$remote_rsync" public/icons/ "$remote:$target"
  done
  echo "Deployed icon catalog to https://$site/storybook/icons/"
  exit 0
fi

node_version=$(node -p 'process.version + " " + process.platform + " " + process.arch')
install_manifest=$(node <<'NODE'
const { scripts = {}, ...manifest } = require('./package.json')
const lifecycle = ['preinstall', 'install', 'postinstall', 'prepublish', 'preprepare', 'prepare', 'postprepare']
manifest.scripts = Object.fromEntries(lifecycle.map(name => [name, scripts[name]]))
console.log(JSON.stringify(manifest))
NODE
)
install_files=(package-lock.json scripts/patch-vaul.mjs)
if [[ -f .npmrc ]]; then install_files+=(.npmrc); fi
dependency_checksums=$(shasum -a 256 "${install_files[@]}")
dependency_key="$node_version
$install_manifest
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

# Load published radii before first paint in both entry points.
export VITE_PUBLISHED_TOKENS=1
link_published_tokens() {
  perl -pi -e 's|</head>|<link rel="stylesheet" href="/api/primitivo/palette?format=css"></head>|' "$@"
}

if [[ "$mode" == storybook ]]; then
  if ! BLANK_SKIP_STORYBOOK_STATIC=1 STORYBOOK_OUTPUT_DIR="$bundle/storybook" \
    npm run build-storybook > "$bundle/storybook.log" 2>&1; then
    tail -n 60 "$bundle/storybook.log" >&2
    exit 1
  fi
  link_published_tokens "$bundle/storybook/iframe.html"
  static_excludes=()
  for directory in "${static_directories[@]}"; do static_excludes+=("--exclude=/$directory/"); done
  rsync "${rsync_options[@]}" "${static_excludes[@]}" \
    --rsync-path="$remote_rsync" "$bundle/storybook/" "$remote:$live/storybook/"
  echo "Deployed https://$site/storybook/"
  exit 0
fi

mkdir -p "$bundle/frontend"
(
  shopt -s dotglob nullglob
  for asset in public/*; do
    case "${asset##*/}" in icons|flags|payments|fonts) continue ;; esac
    cp -R "$asset" "$bundle/frontend/"
  done
)
BLANK_STAGE_FRONTEND_PUBLIC=1 npm run build -- --outDir "$bundle/frontend" --emptyOutDir false \
  > "$bundle/frontend.log" 2>&1 &
frontend_pid=$!
BLANK_SKIP_STORYBOOK_STATIC=1 STORYBOOK_OUTPUT_DIR="$bundle/storybook" \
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
link_published_tokens "$bundle/frontend/index.html" "$bundle/storybook/iframe.html"

# Build into sibling directories so neither builder can clean the other's output.
mkdir -p "$bundle/primitivo"
mv "$bundle/frontend" "$bundle/live"
mv "$bundle/storybook" "$bundle/live/storybook"
# Keep the local mirror out of both static builds.
mirror_pattern='*-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f].*'
static_excludes=("--exclude=/live/fonts/$mirror_pattern" "--exclude=/live/storybook/fonts/$mirror_pattern")
for directory in "${static_directories[@]}"; do
  if [[ "$mode" == default && "$directory" != fonts ]]; then
    static_excludes+=("--exclude=/live/$directory/" "--exclude=/live/storybook/$directory/")
    continue
  fi
  test -d "$PWD/public/$directory"
  ln -s "$PWD/public/$directory" "$bundle/live/$directory"
  ln -s "$PWD/public/$directory" "$bundle/live/storybook/$directory"
done
cp src/tools/primitives/font-publication.php "$bundle/primitivo/"
cp src/tools/primitives/primitives-api.php "$bundle/primitivo/primitivo-api.php"
cp src/tokens/{primitives,themes,radii}.css src/tools/settings.json "$bundle/primitivo/"

# Keep server-managed files in Primitivo while removing stale public assets.
cd "$bundle"
if [[ "$mode" == default ]]; then
  echo "Skipping icons, flags, and payments"
else
  echo "Syncing icons, flags, and payments"
fi
# Follow the staged catalog links locally so production receives ordinary files.
rsync "${rsync_options[@]}" ${static_excludes[@]+"${static_excludes[@]}"} --copy-links \
  --filter='P /primitivo/***' --rsync-path="$remote_rsync" \
  live primitivo "$remote:$root/"

# Import the current publication once. Subsequent deploys keep the active stylesheets.
ssh -o BatchMode=yes "$remote" \
  "sudo -n -u blank-primitivo php '$root/primitivo/primitivo-api.php' --migrate-publication"

echo "Deployed https://$site/"
echo "Deployed https://$site/storybook/"
