# Blank

## Default workflow

- Start small. Search for the affected rule with `rg -n`, read only the
  relevant lines of source, story and specification, and make the smallest
  change that meets the request. Update only the affected documentation.
- For UI changes, run one focused local browser check. Reuse the running
  Storybook and `npm run quick -- --help` for command syntax. For example,
  `npm run quick -- Toast '.blank-toast' --click 'Show a toast' --hover-same background-color`.
  Use `--next` to share Chromium across related examples. If no server is
  running, start one with `npm run storybook -- --ci` and reuse its URL.
- Prefer an existing targeted check or direct browser inspection if the
  helper doesn't fit. Don't write one-off automation for small tweaks.
  If the test setup fails, switch to a simpler check. If the UI fails,
  fix the affected behavior and recheck it. Report any remaining blocker.
- Only switch to deep investigation, broad searches, external design
  comparisons or full regression suites when the user explicitly asks for
  a careful review or extended checks. Repeated attempts alone don't
  trigger that switch. Run independent required checks concurrently.

## Where to look

- Before assembling a new screen, read [the default composition rules](DESIGN.md#assemble-with-defaults-first).

- Use [DESIGN.md](DESIGN.md) to locate design documentation when the relevant
  specification is unclear or the change spans components or foundations.
  Record reusable rules in the applicable guide and keep component decisions
  with their rationale and verification steps in the affected specification.
- Update the affected specification when its public API, appearance,
  behavior, accessibility, or verification steps change. For an internal
  refactor, verify that the existing specification still applies.
- When explicitly asked for a design comparison, look for the closest Graphical
  analog in `/Users/cherenkevich/Downloads/untitled-theme/gui/components/untitled/`
  when available. Read the relevant sections for comparison and verify Blank's
  behavior and token assignments against its own source and stories.
- When writing `docs` specifications, record gaps in `docs/gaps.md`.
  Create it with the first concrete case, such as a missing component
  capability, an unclear rule, a mismatch with Storybook, or a hardcoded
  design value that may belong in the shared token scale. Record where
  it happened, what was needed, what got in the way, and how to verify it.
  When resolved, link the entry to the updated specification or fix.
- [README.md](README.md) covers local development and deployment.

## Storybook navigation

- Keep component stories in a flat, single-level list within the existing
  Components section. Each component has one story file and one sidebar entry.
  Show variants, states, and examples together on that component's page.
- Ask the user before adding any Storybook folder, nested category, or additional
  sidebar entry for an existing component.

## Checks and releases

- For a requested in-depth Input review, follow the
  [Input checks](docs/components/Input.md#verification). Include tag and
  focus checks for trailing accessories. Report physical iPhone Safari
  verification separately.
- Publish each requested round with `scripts/deploy.sh` so the result is
  available on a phone. Group related tweaks from the same request into one
  deployment. Skip deployment for local-only requests, agent instructions and tooling-only changes.
  Run `npm run docs:check` when changing documentation or moving files it references.
- Check production only when the user asks.

## Context

- Scope searches and diffs to the task. Start routine shell output at about
  2,000 tokens and inspect relevant hunks, assertions, and failures. Expand
  when evidence is incomplete or a skill requires a full source.
- Do not search, read, or write `/tmp` or `/private/tmp` for work on Blank.
  Keep scratch files and verbose logs in the project's ignored `.tmp/`
  directory. Keep reusable scripts in `scripts/`. Return exit status and a
  short result for routine checks. Read the relevant log excerpt on failure
  or when a warning affects the result.
- Prefer waiting for completion of builds and deploys. If a command is
  still running, use the longest supported wait up to 60 seconds instead
  of sending several short status calls. Check sooner when the command
  needs input or an earlier result would change the next step.
- Before implementing after a long exploration, capture the agreed behavior,
  relevant files, and acceptance checks in a short summary for handoff.
