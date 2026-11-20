# Spinner

## Usage contract

Use Spinner for work in progress when the completion percentage is
unknown. Use [Button](button.md) or [Input](input.md)'s own `loading`
state when the work belongs to that control.

```tsx
<Spinner label="Loading invoices" />
```

- Give a standalone spinner a task-specific `label` to announce it as a
  status. Use `decorative` when visible loading text already conveys the
  same information.
- Size defaults to M and tone to `neutral`. Blank defaults to petals.
  Use `SpinnerProvider` at the root to choose one shape for the project.
  Reduced motion keeps the drawing static.

[React API](../../src/components/Spinner/Spinner.tsx) ·
[Storybook examples](../../src/components/Spinner/Spinner.stories.tsx)

## Design and implementation

Spinner indicates work in progress when the completion percentage is
unknown. The [Figma component](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=109%3A1454)
provides four sizes. The web scale extends it with XXS and XL. The sizes
are XXS (12 px), XS (16 px), S (20 px), M (24 px), L (32 px), and XL (40 px).
The default size is M and the default tone is `neutral`. The legacy explicit
`tone="default"` selects the primary action color.

Use one shape throughout a project. Blank defaults to petals, including
loading states in Button and Input. To choose the ring for another project,
wrap the React app at its root in `<SpinnerProvider variant="ring">`. Use the
same choice for every React root if the project has more than one.

Both SVG shapes use the active theme and the same default stroke as Icon,
1.75 px at 24 × 24 px. The stroke scales with the drawing.
The ring's visible stroke travels around a fixed circle once every 800 ms.
Petals use nine rounded spokes with a highlight that advances every 100 ms.
Reduced motion keeps both shapes static. Pair a decorative spinner with
visible loading text. A standalone spinner exposes its `label` as a status
for assistive technology.

Use the same size beside text of the corresponding font size. Storybook
shows both shapes on the Spinner page in all six sizes in the neutral tone.
Check both shapes with reduced motion enabled and verify that setting the
root provider also switches the loading indicators inside controls.

Use `tone="inherit"` inside a control when the spinner should take the
control's foreground color. Filled action buttons and Floating use it for
contrast on their surfaces. Secondary and Tertiary buttons use neutral.
