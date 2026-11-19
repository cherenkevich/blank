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

## Deploy

Run `./scripts/deploy.sh` with SSH access to the production droplet.
The script builds the frontend and Storybook, then uses rsync to update the
same production directory. It compares file contents, removes obsolete build
output, and verifies both sites over HTTPS. To roll back, deploy the desired
previous source revision.

- Frontend at https://blank.cherenkevich.com/
- Storybook at https://blank.cherenkevich.com/storybook/

## Design tokens

[Primitives](https://blank.cherenkevich.com/storybook/?path=/story/blank-primitives--default) uses the palette engine
from the Figma plugin. In the published Storybook, **Apply** opens a
confirmation. **Publish** saves the recipe and generated color primitives
to Blank's server. Anyone visiting the catalog can publish. Frontend and
Storybook both load that palette. The editor
can keep a local draft based on the current published revision. Before the
first publication it opens the existing browser recipe, so the chosen
device can publish its own palette.

Production serves `/api/primitivo/palette` through the Blank Apache vhost
and a dedicated PHP-FPM pool. The script lives in the site's `primitivo`
directory outside the public tree and the palette state lives in
`/var/lib/blank-primitivo`. Keep that directory across deployments.

In local Storybook, **Apply** still updates the workspace snapshot and
regenerates its CSS. The published palette supplies the production color
primitives independently of that snapshot.

`src/tokens/figma.variables.json` is the snapshot of the Blank Figma Variables
collections. It preserves Figma IDs, names, scopes, modes, and aliases.
Run `npm run tokens:generate` after updating the snapshot, and commit the
generated `src/tokens/tokens.css` with it. `npm run tokens:check` verifies that
the two files agree.

The frontend and Storybook load the same CSS. Use semantic variables such as
`var(--blank-color-layer-page)` in components. Light is the default. Set
`data-theme="dark"` or `data-theme="light"` on a root element to select a mode.

## Documentation

[DESIGN.md](DESIGN.md) records Blank's design and interaction principles.
The [decision log](docs/decisions.md) and [component notes](docs/components/)
capture the reasoning and behavior that help with future changes.
