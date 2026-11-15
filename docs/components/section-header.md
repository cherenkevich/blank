# Section Header

Section Header introduces a section of content. Choose the
native heading level with `as` to fit the page outline. It defaults to `h2`.

Use Body M Emphasis in Content Secondary, with 24 px above and on each side,
and 12 px below. The shared full-width Separator sits at the bottom with 24 px insets.
Pass `hasSeparator={false}` to use a heading without the bottom line.
In lists, omit the row separator at the end of each group.

Use `lead` and `trail` for optional compact, static content before and after
the heading label. Each slot accepts a `{ kind, props }` object for an `icon`, a full
`badge`, or a Badge `marker`. Use at most one icon and one full badge per
heading. Markers can appear on both sides. Use a 24 px icon and a full Badge
in S. Keep each occupied slot 8 px from the label and center it against the
first line if the title wraps. Give markers that convey status an accessible
label.

Use `action` for one control at the inline end of the row, outside the
heading. Use Ghost Button M with an optional chevron, or a compact icon button
with an accessible name. Give the control a 48 px touch target. Leave 12 px
between the heading and action and align the action with the first line. When
using an icon-only action, omit the inline Icon.

[Storybook demo](https://blank.cherenkevich.com/storybook/?path=/story/blank-components-section-header--variants)
