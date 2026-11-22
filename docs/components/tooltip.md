# Tooltip

## Usage contract

Use Tooltip to reveal information tied to a specific button. In Blank it
opens a nonmodal Snackbar popover and can contain focusable actions. Use
[Menu](menu.md) for a group of commands or [Toast](toast.md) for a transient
notification without an anchor.

```tsx
<Tooltip
  trigger={<Button label="About sync" />}
  tail="top-center"
  snackbar={{ title: 'How sync works', description: 'Changes sync when you reconnect.' }}
/>
```

- Supply an accessible trigger button and a Snackbar title that names the
  popover. Choose `tail` by the panel edge that points toward the trigger.
  The panel can flip to fit.
- Activating the trigger toggles the popover. Escape and outside clicks
  dismiss it. Use `open` with `onOpenChange` to coordinate triggers or
  close the popover from a Snackbar action.

[React API](../../src/components/Tooltip/Tooltip.tsx) ·
[Storybook examples](../../src/components/Tooltip/Tooltip.stories.tsx)

## Design and implementation

Set `tail` to `top-left`, `top-center`, `top-right`, `bottom-left`,
`bottom-center`, `bottom-right`, `left-center`, or `right-center`.
The name refers to the edge of the panel that points at the trigger.
Corner positions follow the leading and trailing edges in right-to-left
layouts. The preferred side flips when space is limited. The pointer
follows the resolved side and its tip sits 8 px from the trigger.

The button opens and closes the panel. Escape and outside clicks dismiss
it. The panel is a nonmodal popover labelled by the Snackbar title and
can contain focusable actions.
When it contains no actions or close button, clicking or tapping the
panel dismisses it. The surface has an accessible Dismiss button.

Tooltip uses the [shared floating panel transition](../../DESIGN.md#interaction).
The panel and pointer scale together around the pointer tip and move
away from the trigger along the resolved side.

The six assets come from the Figma [Top Tail](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=350-23561)
and [Bottom Tail](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=350-23681)
variants. The floating panel always uses the dark theme, and the SVG masks
match the Floating layer of its Snackbar. The corner
masks meet the rounded panel at the SVG shoulder and the center masks
overlap the panel slightly. The side pointers rotate the top-center SVG.
A single shadow follows the combined shape with a 1.6 px vertical offset and 14% opacity.
