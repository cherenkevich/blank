---
name: blank-sync-tokens-to-figma
description: Compare or sync Blank design tokens from the codebase and published Storybook into existing Figma variables. Use for Blank-to-Figma token sync, architecture diffs, and verification. This workflow excludes shadows and reverse sync.
---

# Sync Blank tokens to Figma

Use the Figma `figma-use` skill and the official Figma connector. Resolve the file from the user's link or established target. For Blank Design System the known file key is `5omh9L8ky2tWmx1SDm2MWn`. Reuse the file session for follow-ups. A comparison request is read-only.

## Build the expected values

- Use `src/tokens/primitives.css`, `typography.css`, and `themes.css` for the code inventory. Match variables within `Primitives`, `Typography`, and `Themes` by exact token path or the equivalent flattened CSS custom property after removing `--blank-`. Reject ambiguous matches. Expected modes are `Value` for Primitives and Typography, and `Light` and `Dark` for Themes.
- For colors, Blank's source of truth is the published Storybook revision. Read fresh JSON from `https://blank.cherenkevich.com/api/primitivo/palette` and the same endpoint with `?collection=themes`. Use the published palette over bundled primitive colors. Use the published role assignments over defaults from `src/tools/themes/color-roles.json`, keyed by mode ID. Apply the same role migrations and legacy mappings as `parseThemes` in `src/tools/themes/color-roles.ts`. If published data cannot be read, report the blocker. Use bundled colors alone when the user explicitly asks for the local CSS snapshot, including its later mode-specific overrides.
- Import published hex colors as sRGB. Convert bundled OKLCH colors to sRGB where needed. Parse numeric dimensions in CSS pixels into Figma numbers, and keep string values and direct CSS references. Convert only the numeric `opacity/*` primitives from CSS 0–1 to the Figma 0–100 scale. For example, CSS `0.05` maps to Figma `5`. Published theme opacity is already a percentage.
- Ignore shadows. Preserve existing Figma variable IDs, names, collections, and modes. Sync existing variables only. Report unmatched names instead of creating, deleting, or renaming variables. Resolve reference targets and check collection, mode, type, and uniqueness before applying changes.

## Write and verify

For each Themes cell, use the source primitive path and authored opacity, rather than resolving the role to an RGB value:

- Use a plain Figma variable alias for an opaque role.
- For a translucent role, pass `{ color: figma.variables.createVariableAlias(primitive), opacity: percent }` to `setValueForMode`. Figma calls this `VariableComposedColor`. The opacity is a number from 0 to 100. This keeps the reference to the original primitive without adding alpha variants. [Figma Plugin API](https://developers.figma.com/docs/plugins/working-with-variables/#example-authoring-a-composed-color-variable)
- If a connector cannot write a composed color, report the affected cells. Preserve the reference and opacity requirement and avoid flattening them to RGBA.

Update only differing cells. Independently reread saved values after writing. Compare alias target IDs, composed opacity and RGB channels where applicable, allowing for Figma float precision. Verify the opacity primitive scale separately and confirm that every matched Themes cell points to the intended primitive in each mode. Report checked and changed counts by collection or mode, skipped names and any mismatches. Record the published revisions used so a discrepancy with Storybook can be investigated.
