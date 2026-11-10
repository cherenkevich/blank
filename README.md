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
The script builds and uploads the frontend and Storybook in one release.
It switches the live release and checks both over HTTPS.

- Frontend at https://blank.cherenkevich.com/
- Storybook at https://blank.cherenkevich.com/storybook/
