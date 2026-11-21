# ButtonGroup

## Usage contract

Use ButtonGroup for the main actions at the bottom of a screen. Use a
[Button](button.md) for an action placed within the content.

```tsx
<ButtonGroup rows={[[
  { label: 'Cancel', variant: 'secondary', onClick: cancel },
  { label: 'Save changes', onClick: save },
]]} />
```

- Pass one or two `rows`, with one or two labeled actions per row. A single
  button fills its row. In a single-row pair with one Primary, the stack
  places Primary at the inline end.
  For a simple stack, `primary` and optional `secondary` are also supported.
- Label each action by what it does. Verify the keyboard order matches the
  visual order.
- The screen controls placement. For persistent actions, reserve space below
  the scrollable content for the full stack, including a wrapping disclaimer.

[React API](../../src/components/ButtonGroup/ButtonGroup.tsx) ·
[Storybook examples](../../src/components/ButtonGroup/ButtonGroup.stories.tsx)

## Design and implementation

Each row uses size L buttons. A pair shares the available width evenly.
The gap is 12 px between buttons and rows.
Row actions support Primary (default), Secondary, Danger, and Warning.

The `primary` and `secondary` props also support a single action or a pair.
The pair occupies separate rows by default and shares a row with
`layout="horizontal"`.

Pass `listItem` to render a full-width ListItem above the actions. The row
uses its own insets. Give it 4 px from the top of the stack and 4 px to the
buttons. Use Body M Emphasis for the main primary text. Stacks without a
ListItem use a 16 px top inset.

Choose `background` for the Floating surface and add `elevated` for an
Elevation XL shadow with 13% opacity in each layer. Pass an optional
`disclaimer` for centered Body S text in Content Secondary with a 12 px gap above it and a
16 px bottom inset. Stacks without a disclaimer use a 24 px bottom inset.

For persistent actions, place the stack after the scrollable content in a
viewport-height screen layout. Use two grid rows, `minmax(0, 1fr) auto`,
with scrolling on the first row. The action row stays visible and reserves
space for its full height, including a multiline disclaimer.

In Storybook, the elevated example includes the ListItem and is fixed to the
viewport bottom within the centered demo column. The demo reserves bottom
padding equal to its rendered height. In both themes, verify that the fixed
stack uses the same Floating surface as Drawer and casts a shadow. The inline examples use
transparent backgrounds and have separators that span the column.
