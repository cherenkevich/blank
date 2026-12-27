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

`src/tokens/` contains the CSS shared by the frontend and Storybook.
`primitives.css` holds base values and scales, including font families, shadows,
and corner smoothing.
`typography.css` holds the typography styles that use those base values.
`themes.css` defines the semantic roles and their Light and Dark assignments. Components use semantic variables such as
`var(--blank-color-layer-page)`. Set `data-theme="dark"` or
`data-theme="light"` on the root to select a mode.

In Storybook, open Blank → Tools. Use Primitives to edit the color palette and
Themes to assign colors by mode. Radii sets None, Auto or Full per component family and shared corner smoothing
in both modes. Its previews are local until Publish. Reset reloads saved settings.
Local publication writes `src/tokens/radii.css`.
The editors' published revisions are the source of truth for those values.
Maintain other tokens in code.
Apply opens Cancel and Publish. Publish requests the PIN when the server requires it. In local Storybook, Publish writes
to the corresponding workspace stylesheet. Themes updates declarations in the
existing Light and Dark blocks and keeps the editor revision and fallback
values with the CSS. Commit the CSS changes to carry them into the next
build. Reset and concurrent-tab checks use the saved revision.

In published Storybook, Publish generates CSS and saves it together with
all editor revisions in one atomic publication. The frontend and Storybook
read the saved CSS from `/api/primitivo/palette?format=css` over the bundled
defaults. The API runs in Blank's Apache vhost and dedicated PHP-FPM pool.
Keep `/var/lib/blank-primitivo` across deployments to preserve published
colors, shapes and editor revisions. The first deployment upgrades the existing color
state once. Subsequent deployments reuse the saved publication.

## Documentation

Start at [DESIGN.md](DESIGN.md) for Blank's foundations, component specifications,
screen composition rules, and verification. Run `npm run docs:check` to check
catalog coverage and local documentation links and anchors.
