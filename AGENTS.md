# Blank

## Where to look

- Before assembling a new screen, read [the default composition rules](DESIGN.md#assemble-with-defaults-first).

- For a routine change to one component, start with its source, Storybook
  story, and the relevant sections of its specification in `docs/components/`.
  Use `rg -n` to locate the affected rules and verification steps. Open a
  shared guide when the change touches a shared rule or the specification
  points to it for the affected behavior.
- Use [DESIGN.md](DESIGN.md) to locate design documentation when the relevant
  specification is unclear or the change spans components or foundations.
  Record reusable rules in the applicable guide and keep component decisions
  with their rationale and verification steps in the affected specification.
- Update the affected specification when its public API, appearance,
  behavior, accessibility, or verification steps change. For an internal
  refactor, verify that the existing specification still applies.
- When writing a component specification, look for the closest Graphical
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

- For routine tweaks using established Blank patterns, follow the component
  specifications and existing checks. Use additional design skills for open questions
  or when requested.
- Reuse one local Storybook and existing browser checks in `scripts/` during
  iteration. For Input layout, focus, Clear, or tags, follow the
  [Input checks](docs/components/Input.md#verification) before and after deployment.
  Trailing accessory changes also require tag and focus checks. Report
  physical iPhone Safari verification separately.
- Group related tweaks into one release. Deploy and verify with
  `scripts/deploy.sh` unless the user requests local work or the change only
  affects agent instructions. Deploy intermediate revisions when production
  verification requires it or the user requests it. The script builds both
  targets. Run separate builds for diagnosis, build changes, or local verification.
- For a routine CSS tweak, run one focused browser check on the deployed
  change. Run additional checks when the component specifications require them or
  when the change or a failure calls for broader verification.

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
