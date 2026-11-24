---
name: blank-screenshot-to-code
description: Turn one or more UI screenshots into a working React component or composition in the Blank repository using existing Blank components and tokens. Use when a screenshot is the reference for building or adapting UI in Blank code.
---

# Build Blank UI from screenshots

## Read the reference

- Identify the requested element and its boundaries, content hierarchy, control roles, and repeated parts. With multiple screenshots, separate actual state or layout changes from differences in content and viewport.
- Treat visible structure and copy as evidence. Use Blank specifications to resolve semantics, keyboard behavior, sizing, and states the images cannot show. If an unresolved interpretation materially changes the public API or interaction, flag it and clarify when a reversible assumption is insufficient.
- Preserve the supplied copy where legible. Use the screenshot to guide structure and relationships. Apply Blank's documented visual defaults unless the user explicitly requests a deviation.

## Choose the smallest implementation

- Start with [the composition rules](../../../DESIGN.md#assemble-with-defaults-first). Use the [catalog](../../../docs/components.md) to match roles to components, then inspect the matching specs, source, and stories for supported variants, accessories, and composition patterns.
- Use an existing component directly if it covers the requested UI. Compose existing components when the screenshot shows a product-specific arrangement. Extract a reusable component when the requested element has a distinct responsibility or a stable composition the user wants to reuse. Follow [AGENTS.md](../../../AGENTS.md) for project conventions.
- Keep the public API tied to intended caller choices. Use named variants for supported structural, visual, or behavior differences. Expose text, callbacks, and optional parts where callers need control. Use named composition points when callers supply different content with the same role. Keep internal labels, wrappers, and required parts internal.
- Use documented component defaults first. For styles owned by the new composition, use [the foundations](../../../docs/foundations.md) to choose existing tokens by semantic role and verify the actual token definitions. Preserve semantic elements and existing focus, disabled, and interaction behavior. If a component capability or token is missing, call out the gap and follow the repository's gap guidance when writing specs.

## Implement and verify

- Implement through the relevant React entry point. For a new shared component, follow neighboring source, export, Storybook, and documentation conventions. For an existing component change, update the affected specification when its public behavior changes.
- Verify the result with the [project checks](../../../docs/verification.md#match-the-check-to-the-change). Compare the rendered result with the reference for content, hierarchy, and layout. Check any relevant responsive or interactive behavior specified by Blank, including keyboard use and supported themes when affected.
- Report what was implemented, which Blank components or tokens were reused, any material assumptions or gaps, and what was verified.
