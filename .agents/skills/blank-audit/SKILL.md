---
name: blank-audit
description: Audit Blank UI for theme drift, including styles that bypass shared tokens, unresolved variables, and component treatments that diverge from their specifications. Use for explicit audits and requested repairs of this drift.
---

# Audit Blank theme drift

Use the requested component, screen, token, or diff as the audit scope. Read [DESIGN.md](../../../DESIGN.md) to locate the relevant guidance. Start with the affected component specification, source, and Storybook story. Read [Foundations](../../../docs/foundations.md) for shared rules and [Verification](../../../docs/verification.md) for the affected checks.

## Confirm drift at the consumer

Trace a suspicious declaration through token ownership, aliases, inheritance, the cascade, and overrides to the element it styles. In the affected variants, sizes, states, themes, and viewports, check which declaration wins. For popups, check the portal's variable scope. Use the relevant Storybook story or affected screen to confirm rendered effects when available.

Check suspicious literals, unresolved variables, and repeated local treatments against their intended roles. A literal in a token definition, structural geometry, or a documented exception can be valid. A literal on a themed consumer can freeze a value even when it matches the currently resolved token. Check the full typography treatment and any foreground and background pairing before proposing a replacement. Equal values can serve distinct roles.

Group affected consumers by the shared cause. For each finding, cite the owning declaration and a representative consumer, explain the visible or behavioral effect, and identify an existing token or supported variant when one fits. If the intended treatment is unclear, report the evidence and the open question. When Blank lacks a suitable capability, describe the gap and how to verify it.

## Report or repair

For an audit, report findings in impact order and give the checked scope, including any limits on browser verification. For requested repairs, change the owning source and check affected consumers using the relevant specification and verification guide. Preserve supported behavior and semantic distinctions. For confirmed gaps encountered during repair, record them in [the gap journal](../../../docs/gaps.md).

State which checks ran and which results came from source inspection or rendered review. Report zero findings when the evidence supports that result.
