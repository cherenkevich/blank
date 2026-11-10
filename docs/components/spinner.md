# Spinner

Spinner indicates work in progress when the completion percentage is
unknown. The [Figma component](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=109%3A1454)
provides XS (16 px), S (20 px), M (24 px), and L (32 px) in Default and Neutral.
The default in React is M. Use the `tone` prop to choose the palette.

The original Figma arcs act as masks so their geometry and opacity carry over
and color follows the active theme. The arc rotates linearly once every
800 ms. Reduced motion keeps it static. Pair a decorative spinner with
visible loading text. A standalone spinner exposes its `label` as a status
for assistive technology.
