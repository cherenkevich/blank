# ButtonStack

Use ButtonStack at the bottom of a screen. Pass `rows` with one or two
rows. Each row takes one or two size L buttons. A single button fills the
row and a pair shares it evenly. The gap is 12 px between buttons and rows.
Row actions support Primary (default), Secondary, Danger, and Warning.
In a single-row pair, place Primary at the inline end and follow the visual
order during keyboard navigation.

The `primary` and `secondary` props also support a single action or a pair.
The pair occupies separate rows by default and shares a row with
`layout="horizontal"`.

Pass `listItem` to render a full-width ListItem above the actions. The row
uses its own insets. Give it 4 px from the top of the stack and 4 px to the
buttons. Use Body M Emphasis for the main primary text. Stacks without a
ListItem use a 16 px top inset.

Choose `background` for an island surface and add `elevated` for an
Elevation XL shadow with 13% opacity in each layer. Pass an optional
`disclaimer` for centered Body S text in Content Secondary with a 12 px gap above it and a
20 px bottom inset. Stacks without a disclaimer use a 24 px bottom inset.

For persistent actions, place the stack after the scrollable content in a
viewport-height screen layout. Use two grid rows, `minmax(0, 1fr) auto`,
with scrolling on the first row. The action row stays visible and reserves
space for its full height, including a multiline disclaimer.

In Storybook, the elevated example includes the ListItem and is fixed to the
viewport bottom within the centered demo column. The demo reserves bottom
padding equal to its rendered height. The inline examples have separators
that span the column.
