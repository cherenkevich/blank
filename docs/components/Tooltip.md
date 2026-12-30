# Tooltip

## Purpose and when to use

Reveal contextual information next to a specific control. In Blank, Tooltip is a click-open, nonmodal popover that can contain a follow-up action.

## When to choose an alternative

Use [Menu](Menu.md) for a list of commands, [Snackbar](Snackbar.md) for a notice in the page flow, and [Drawer](Drawer.md) for a modal task.

## Public API and composition

```tsx
<Tooltip
  trigger={<Button label="About sync" />}
  tail="top-center"
  snackbar={{ title: 'How sync works', description: 'Changes sync when you reconnect.' }}
/>
```

Pass a button as `trigger` and the content as `snackbar`. Choose `tail` from `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`, `left-center`, or `right-center`. The name describes the panel edge that points back to the trigger. Use `defaultOpen` for the initial state or `open` with `onOpenChange` to coordinate popovers or close one from a supplied action.

## Anatomy

Base UI Popover provides the trigger, portal, positioner, and popup. The popup contains a Snackbar whose title and description label the popover. An SVG mask paints the tail. A message without actions or a close callback gets a surface-wide Dismiss control.

## Layout and geometry

The positioner can flip the preferred side and shift its alignment to fit. Corner attachments follow the logical start and end edges in RTL. The tail follows the resolved placement. Its nominal tip-to-trigger gap is 8 px.

Six individually cropped SVG files provide top and bottom corner and center shapes. Their masks fill the tail box independently of the Snackbar width. Side placements rotate the top-center shape. The corner masks meet the panel at the shoulder and the center masks overlap its edge slightly. The positioner constrains the panel to the viewport and accounts for the available width on side placements.

## States and behavior

- Activating the trigger toggles the popover. Escape and outside interaction dismiss it. Interactive content can receive keyboard focus.
- With no actions or close callback, clicking the passive surface dismisses it. When the Snackbar includes a focusable control, the surface-wide Dismiss overlay is hidden and that control owns its interaction.
- Panel and tail move together using the shared floating-panel transition. The transform origin follows the tail. Reduced motion keeps the opacity treatment.
- Visible keyboard focus on the surface-wide Dismiss control tints the panel and tail together. The surface and its message text use the text cursor, including when a message has a separate action. The surface keeps its resting color on hover. Forced colors use a system focus fill.

## Token assignments

The popup uses Dark content in both page modes. The panel and tail inherit the surrounding theme’s `--blank-color-layer-floating`. The tail box uses `--blank-spacing-24` for its width, with asset-specific heights. One drop shadow follows the combined shape. The Snackbar supplies the content spacing and typography.

## Accessibility

Give the trigger its own accessible name and provide a meaningful Snackbar title for the dialog. Supply a description when it adds context. Name any actions and localize `dismissLabel` when needed. Preserve Escape dismissal, keyboard access to the contents, and focus return to the trigger.

## Verification

Review the [Tooltip story](../../src/components/Tooltip/Tooltip.stories.tsx). Check all eight placements, including the rotated side tails, side flips near viewport edges, and RTL corner placement. Check the seam between mask and panel at narrow widths and verify that both share the same surface color at rest, on hover, and during keyboard focus in Light, Dark, and forced colors. Move the pointer over the letters in both the title-only example and a description with an action. Verify the text cursor in both examples. Exercise pointer and keyboard opening, Escape, outside dismissal, passive-surface dismissal, and a Snackbar with actions. Check focus return and reduced motion.

[React implementation](../../src/components/Tooltip/Tooltip.tsx) · [Styles](../../src/components/Tooltip/Tooltip.css) · Tail assets (`src/components/Tooltip/tails/`) · [Shared verification guide](../verification.md)
