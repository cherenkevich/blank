# Spinner

Spinner indicates work in progress when the completion percentage is
unknown. The [Figma component](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=109%3A1454)
provides four sizes. The web scale extends it with XXS and XL. The sizes
are XXS (12 px), XS (16 px), S (20 px), M (24 px), L (32 px), and XL (40 px).
The default is M. Use the `tone` prop to choose Default or Neutral.

The SVG circle uses the active theme and the same default stroke as Icon,
1.75 px at 24 × 24 px. The stroke scales with the drawing.
The visible stroke travels around a fixed circle once every 800 ms. Reduced motion keeps it static. Pair a decorative spinner with
visible loading text. A standalone spinner exposes its `label` as a status
for assistive technology.

Use the same size beside text of the corresponding font size. Storybook
shows the six sizes in both tones on one page.

Use `tone="inherit"` inside a control when the spinner should take the
control's foreground color. Button uses it for its loading state.
