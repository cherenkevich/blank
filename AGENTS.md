# Blank

Read [DESIGN.md](DESIGN.md) before changing tokens, components, or interaction
behavior. Use [README.md](README.md) for local development and deployment.

When a change establishes a reusable design rule, update DESIGN.md. Record
component-specific behavior in its notes under docs/components/. Use
docs/decisions.md for decisions whose reasoning will matter later. Update the
relevant section in the same change and summarize the outcome and why it was
chosen. Keep chat transcripts and routine edits out of the decision log.

Deploy completed changes to production by default using `scripts/deploy.sh`.
Verify the release before reporting completion. Skip deployment when the user
asks to keep the change local.

## Web platform guidance

Use the project’s Modern Web Guidance skill when reviewing existing components
or choosing HTML, CSS, and browser APIs for new components. Use Baseline
Widely available as the compatibility reference. Check relevant Safari support
and verify the component behavior documented in DESIGN.md and its component notes.

## Keep tool output focused

- Locate the relevant sections of DESIGN.md and component notes with `rg -n`,
  then read those sections and any rules they reference. Scope searches and
  diffs to the task. For Modern Web Guidance, retrieve the answer to the
  specific platform question and its compatibility evidence.
- Within a task, reuse Modern Web Guidance already retrieved for the same
  browser capability. Consult additional design skills when they address an
  open question about the change, or when explicitly requested.
- Save verbose build, browser-check, and deploy output to a temporary log.
  Check the command's exit status. Bring back the verification result and
  relevant warnings or error excerpts. Expand the excerpt when needed to
  diagnose a failure. A polling call should retrieve only new output. When
  waiting on a build or deploy, start with a 10–30 second wait and adjust
  based on progress. Use shorter waits for commands that need interaction.
- For routine shell calls, start with a `max_output_tokens` cap of about 2,000.
  For diffs, start with the stat and inspect the relevant hunks. For browser
  checks, report the assertions and failures. Read larger outputs in focused
  sections when the task needs the detail, retaining any complete source
  required by the applicable skill.

## Iteration and handoff

- For visual or interaction tuning, reuse one local Storybook session and
  check the affected stories as you iterate. Run required regression checks
  at the documented points and deploy once the change is ready. For changes
  limited to agent instructions, verify the diff locally because the
  published frontend and Storybook do not use those instructions.
- Group related tweaks to the same change into one release after local
  verification. Deploy an intermediate revision when a check needs
  production or the user asks to publish it.
- When exploration becomes lengthy, capture the agreed behavior, relevant
  files, and acceptance checks in a short summary before implementing.
  Use that summary if the work moves to a fresh chat.
- Reuse verified component behavior and compatibility decisions from the
  component notes. When a recurring question is resolved, record the decision,
  supporting source, and any verification needed on future changes there.

## Input changes

Before changing Input layout, focus, Clear, or tags, read the behavior and
verification notes in [docs/components/input.md](docs/components/input.md).
Run the Input browser regression check against Storybook before and after
deployment. Changes to trailing accessories must also pass the tag and focus
checks. Report separately whether the interaction was verified on a physical
iPhone in Safari.
