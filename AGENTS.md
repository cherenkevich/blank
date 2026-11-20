# Blank

## Where to look

- [DESIGN.md](DESIGN.md) holds shared design rules. Before changing tokens,
  components, or interactions, use `rg -n` to find and read the relevant
  sections and any rules they reference. Record new reusable rules there.
- [Component notes](docs/components/) hold behavior and regression checks.
  Read the affected component's notes and record new behavior or compatibility
  decisions there with supporting sources and verification steps.
- [Decision log](docs/decisions.md) records durable decisions and their reasons.
  Update the relevant entry in the same change. Keep routine edits and chat
  transcripts out of it.
- [README.md](README.md) covers local development and deployment.

## Checks and releases

- For routine tweaks using established Blank patterns, follow the component
  notes and existing checks. Use additional design skills for open questions
  or when requested.
- Reuse one local Storybook and existing browser checks in `scripts/` during
  iteration. For Input layout, focus, Clear, or tags, follow the
  [Input checks](docs/components/input.md) before and after deployment.
  Trailing accessory changes also require tag and focus checks. Report
  physical iPhone Safari verification separately.
- Group related tweaks into one release. Deploy and verify with
  `scripts/deploy.sh` unless the user requests local work or the change only
  affects agent instructions. Deploy intermediate revisions when production
  verification requires it or the user requests it. The script builds both
  targets. Run separate builds for diagnosis, build changes, or local verification.

## Context

- Scope searches and diffs to the task. Start routine shell output at about
  2,000 tokens and inspect relevant hunks, assertions, and failures. Expand
  when evidence is incomplete or a skill requires a full source.
- Keep verbose logs in temporary files and check exit status. Read relevant
  warnings and errors. Poll builds and deploys for new output every 10–30
  seconds initially, with shorter waits for interactive commands.
- Before implementing after a long exploration, capture the agreed behavior,
  relevant files, and acceptance checks in a short summary for handoff.
