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

## Input changes

Before changing Input layout, focus, Clear, or tags, read the behavior and
verification notes in [docs/components/input.md](docs/components/input.md).
Run the Input browser regression check against Storybook before and after
deployment. Changes to trailing accessories must also pass the tag and focus
checks. Report separately whether the interaction was verified on a physical
iPhone in Safari.
