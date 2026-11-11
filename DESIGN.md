# Blank design system

Blank is a React and TypeScript implementation of the
[Blank Figma library](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=0%3A1).
Figma describes visual intent. Storybook shows how components render and behave
on the web.

## Foundations

- Load the same self-hosted Inter font in the frontend and Storybook preview.
  The font files and SIL Open Font License live in `src/fonts/`.

- Preserve the names, modes, and aliases of Figma Variables in the source
  snapshot. Regenerate the CSS when the snapshot changes. See the
  [token workflow](README.md#design-tokens).
- Use semantic color roles in components, such as
  `--blank-color-content-primary`. Themes change the role's value. The default
  is Light, and `data-theme="dark"` selects Dark.
- Use the shared opacity tokens for component states.
- Use the Figma effect styles in `src/tokens/shadows.css` for elevation.
  Both the frontend and Storybook load these shared shadow tokens.
- Render Accent in uppercase wherever its tracking is applied.
- Share the generated CSS between the frontend and Storybook. Present colors
  together by palette or role. Show typography as rendered text, with token
  details available for inspection.

## Components

- Use the name from Figma for the component and its Storybook group.
- Keep the React component, its CSS, and its stories together under
  `src/components/`. Use a native HTML control where it provides the required
  semantics and keyboard behavior.
- Prefer CSS for styling, state feedback, and transitions that it can express.
  Use JavaScript for behavior that needs it, such as tracking a drag gesture.
- Give each component one Storybook page. Group its sizes, states, and
  representative combinations in compact matrices or sections. Use the
  shared Dark mode Toggle in the upper-right corner to check both themes.
  Check the appearance against Figma and verify keyboard and touch separately.

## Interaction

- Give keyboard users a visible focus indicator.
- Put every component `:hover` rule inside `@media (hover: hover)`. The
  query may also require `(pointer: fine)`. Keep press and keyboard focus
  feedback outside the hover query so it works with touch and keyboard input.
- Let motion communicate the change in state. Use short, interruptible
  transitions for reversible controls and remove spatial motion when
  `prefers-reduced-motion` is set.
- Radio and Checkbox scale their visible control to 95% on press.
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
- [Avatar](docs/components/avatar.md)
- [Badge](docs/components/badge.md)
- [Segments](docs/components/segments.md)
- [Button](docs/components/button.md)
- [Decision log](docs/decisions.md)
