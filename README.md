# Blank

React and TypeScript workspace for the Blank design system.

Use Node.js 24 and run `npm ci` to install dependencies.

| Command | Purpose |
| --- | --- |
| `npm run storybook` | Develop and review components in isolation |
| `npm run dev` | Run the Vite frontend |
| `npm run lint` | Check the source code |
| `npm run build` | Type-check and build the frontend into `dist/` |
| `npm run build-storybook` | Build the catalog into `storybook-static/` |

Keep component source and its stories together in `src/`. Storybook configuration lives in `.storybook/`.
The generated [component API files](docs/api/index.json) refresh while Vite or
Storybook is running and before `npm run build`. `npm run docs:check` checks the
files without rewriting them.
Restart the local Storybook after running `npm ci`. The install replaces
`node_modules`, including the manager bundle served by the running process.

## Deploy

Run `./scripts/deploy.sh` with SSH access to the production droplet.
The script reuses the dependency install when its fingerprint matches,
builds the frontend and Storybook in parallel, and publishes both with one
locked rsync transfer. It sends the Primitivo API and color roles in the
same transfer when their contents differ. Verify changes locally before
publishing. Check production only on request. Run `npm run docs:check` for changes to
documentation or paths it references.

The default deploy skips the icon, flag, and payment catalogs. Run
`./scripts/deploy.sh all` after changing those catalogs. Standalone local
builds include all catalogs.

Use `./scripts/deploy.sh storybook` for Storybook-only changes. It reuses
the published icons, flags, fonts, and payment logos.
Use `./scripts/deploy.sh all` when those assets change.
Use `./scripts/deploy.sh icons` after changing
`public/icons/` to publish the catalog without a build.

The temporary bundle lives in the project's ignored `.tmp/` directory
and is removed on exit. To roll back, deploy the desired previous source
revision.

- Frontend at https://blank.cherenkevich.com/
- Storybook at https://blank.cherenkevich.com/storybook/

## Design tokens

The frontend and Storybook share four stylesheets in `src/tokens/`.

- `primitives.css` holds palettes, sizes, spacing, radius steps, strokes, font families, opacity and shadows.
- `themes.css` assigns semantic colors to primitives in Light and Dark. Set `data-theme="light"` or `data-theme="dark"` on the root. Storybook starts in Light and remembers the last theme selected from any preview button or the Themes editor in this browser.
- `typography.css` defines text styles.
- `radii.css` assigns Auto or Full to each configurable family and holds the Auto radius scale and shared smoothing coefficient.

Blank → Tools edits Primitives, Themes and Radii. Reset reloads the latest saved state. Apply opens Cancel and Publish. The server requests a PIN when needed. On the Blank welcome screen, tap the invisible bottom-center button to enter the same PIN or sign out of an active session. Tap there again or press Escape to cancel PIN entry. A stale revision cannot overwrite a newer publication.

Fonts scans the selected folder for PNG, JPEG, GIF, WebP and AVIF examples. Use **Rescan** once for an existing library. The Examples filter and label identify families with images. The Examples view shuffles individual images into a feed while preserving search and filters. Images appear before the test drive on each family style tab. When switching font files in the test drive, the previous face remains visible until the new one loads. Line height follows the reading, heading and display samples, with the same font-size adjustment as the reading sample. Local images stay in the browser index. Contrast Foundry examples load from the foundry’s image URLs, with source pages recorded in the catalog. In folders shared by multiple families, use a subfolder named after the family to disambiguate examples. To check import and reload in Storybook, run `node scripts/check-font-gallery.mjs /path/to/single-family-folder 5` with the expected picture count.

Sign in on Welcome with the publication PIN to publish a font from Tools → Fonts → Apply font → a role → Publish to. Only the selected files (up to 16 MiB each) and role settings are published. Shared font assets are publicly readable. Guest assignments stay local and override shared defaults in that browser. Scans never publish files or the library index. The API stores active files by SHA-256 in `/var/www/blank.cherenkevich.com/fonts/assigned/` through the symlink `/var/lib/blank-primitivo/fonts` and atomically replaces `fonts.json` before removing unused files. Interrupted uploads use separate bounded staging slots, cleared on successful replacement or the next upload after one hour. Run `node scripts/check-font-publication.mjs` with PHP 8.1+ to test publication and cleanup locally.

Run `npm run fonts:sync` to mirror active fonts into `public/fonts/`. The server is authoritative. Git and the deploy script exclude the mirror. On the development Mac, the user LaunchAgent `com.cherenkevich.blank.assigned-fonts` runs the script at login and every five minutes. Its plist in `~/Library/LaunchAgents/` contains absolute paths to Node and this checkout. Update those paths if either moves.

Fonts keeps guest favorites in the browser. Opening Fonts while signed in merges local favorites into the shared PIN list in `/var/lib/blank-primitivo/font-bookmarks.json`. Only family and foundry identifiers are synced. Open the corresponding local font folder on each device. To verify, like a family before signing in, open Fonts after signing in on both devices, remove the like on the second device and refocus the first. The heart should clear and stay clear after reload.

Local Publish writes the corresponding stylesheet. Only Primitives also writes [editor settings](src/tools/settings.json), which hold the generator recipe and active scale order. Commit those files together. The workspace finishes a pending palette update before the next editor request or on startup. Revisions are derived from file contents. Keep the token declaration formats covered by [the CSS reader](src/tools/token-css.ts).

The deployed site loads published CSS from `/api/primitivo/palette?format=css` before first paint. Only this stylesheet supplies radii on the deployed site. Local builds use `src/tokens/radii.css`. The collection endpoints return the current CSS and revision, plus generator settings for Primitives. The PHP service keeps the active CSS files and a small `settings.json` manifest in `/var/lib/blank-primitivo`. Keep that directory across deployments. A publish stages the changed stylesheet, atomically switches the manifest under the publication lock and removes the replaced stylesheet. There is no revision history. The first deployment imports the previous publication once. Later deployments leave the active settings in place.

## Documentation

Start at [DESIGN.md](DESIGN.md) for Blank's foundations, component specifications,
screen composition rules, and verification. Run `npm run docs:check` to check
catalog coverage and local documentation links and anchors.
