# Avatar

Avatar displays a photo or initials in sizes S (16 px), M (20 px), L (24 px),
and XL (40 px), following the [Figma Avatar](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=443%3A6288).
Pass a name and an optional image URL. Missing or failed images fall back to
initials derived from the name. The default initials tone uses the same
translucent gray CSS background at every size. Pass `initials` to override them. Use
`decorative` when nearby text already identifies the person.

Set `hasBorder` to draw a 1 px white ring outside the avatar in both themes.
The ring leaves the image area intact. Initials compensate for trailing
letter spacing to keep the letters centered. In Storybook, the Portrait control selects one of four bundled photos or
picks one at random when the story opens. The photo rows share that choice
so the sizes and border can be compared on the same image.

Initials use Avatar-specific font sizes. Set `tone="always-inverted"` for
white initials on black, or pass a palette color such as `tone="blue"` for
white initials on its 500 shade. The tone applies when initials are shown.
