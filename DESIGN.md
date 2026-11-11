# Blank design system

Blank is a React and TypeScript implementation of the
[Blank Figma library](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=0%3A1).
Figma describes visual intent. Storybook shows how components render and behave
on the web.

## Foundations

- Preserve the names, modes, and aliases of Figma Variables in the source
  snapshot. Regenerate the CSS when the snapshot changes. See the
  [token workflow](README.md#design-tokens).
- Use semantic color roles in components, such as
  `--blank-color-content-primary`. Themes change the role's value. The default
  is Light, and `data-theme="dark"` selects Dark.
- Use the shared opacity tokens for component states.
- Use the Figma effect styles in `src/tokens/shadows.css` for elevation.
  Both the frontend and Storybook load these shared shadow tokens.
- Share the generated CSS between the frontend and Storybook. Present colors
  together by palette or role. Show typography as rendered text, with token
  details available for inspection.

## Components

- Use the name from Figma for the component and its Storybook group.
- Keep the React component, its CSS, and its stories together under
  `src/components/`. Use a native HTML control where it provides the required
  semantics and keyboard behavior.
- In Storybook, cover supported sizes and states in both themes. Check the
  appearance against Figma and verify keyboard and touch interaction separately.

## Interaction

- Give keyboard users a visible focus indicator. Gate hover feedback on
  hover-capable pointers so a tap does not leave a hover style behind.
- Let motion communicate the change in state. Use short, interruptible
  transitions for reversible controls and remove spatial motion when
  `prefers-reduced-motion` is set.
- Radio, Checkbox, and Toggle scale their visible control to 95% on press.
  Keep the label and input hit area steady. Use 100 ms to compress and
  160 ms to return, with a quick ease-out. Skip the scale for disabled
  controls and when reduced motion is requested.
- When a control provides its own tap feedback, suppress the native tap flash
  within that component. Scope selection restrictions to the interactive
  surface so users can still copy adjacent text.

## Implementation notes

- [Toggle](docs/components/toggle.md)
- [Radio](docs/components/radio.md)
- [Checkbox](docs/components/checkbox.md)
- [Spinner](docs/components/spinner.md)
- [Indicator](docs/components/indicator.md)
- [Segments](docs/components/segments.md)
- [Decision log](docs/decisions.md)
