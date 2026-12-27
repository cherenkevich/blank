# ButtonGroup

## Purpose and when to use

Arrange a screen's main and supporting actions in a bottom action area. Use it for one or two rows of labeled actions, with optional supporting content.

## When to choose an alternative

Use [Button](Button.md) for an action within the content. For a modal action area, follow the surrounding [Drawer](Drawer.md) or dialog composition and its dismissal rules.

## Public API and composition

```tsx
<ButtonGroup rows={[[
  { label: 'Cancel', variant: 'secondary', onClick: cancel },
  { label: 'Save changes', type: 'submit' },
]]} />
```

| Prop | Use |
| --- | --- |
| `size` | `l` (default) for screen actions or `s` for a compact group inside a padded toolbar. |
| `rows` | One or two rows, each with one or two labeled Button actions. Variants are `primary` (default), `secondary`, `warning`, and `danger`. |
| `primary`, `secondary`, `layout` | Shorthand for a primary action and optional secondary action. Defaults to separate rows. Use `layout="horizontal"` to put the pair in one row. |
| `listItem` | Optional [ListItem](ListItem.md) above the actions, with emphasized primary text. |
| `disclaimer` | Optional supporting content below the actions. |
| `background`, `elevated` | Enable the Floating surface. Enable both to add elevation. |

## Anatomy

The group renders optional ListItem content, a grid of equally sized [Buttons](Button.md), and an optional disclaimer, in that order. Each action retains its own native button semantics.

## Layout and geometry

A single action spans its row. Two actions share the width evenly. The grid uses `--blank-spacing-12` for row and column gaps. The actions and disclaimer use `--blank-spacing-24` inline margins. The ListItem uses its own insets.

The compact S group uses the parent’s insets and retains the 12 px gap. Its buttons are 40 px high.

The L group uses `--blank-spacing-16` at the top by default. With a ListItem, it uses `--blank-spacing-4` above the item and between the item and actions. The bottom inset is `--blank-spacing-24`, or `--blank-spacing-16` with a disclaimer. The disclaimer wraps and sits `--blank-spacing-12` below the actions.

The screen owns placement. For persistent actions in a viewport-height layout, put the group in an auto-sized row after the scrollable content. Reserve its full height, including a wrapping disclaimer.

## States and behavior

A pair in a single row places the sole Primary action at the inline end. The order is applied to the rendered buttons so keyboard traversal follows the display order. Other arrangements preserve the supplied order. Loading, disabled, and press behavior come from Button.

## Token assignments

- A group with a background uses `--blank-color-layer-floating`. Elevation adds `--blank-shadow-elevation-xl` when the background is enabled.
- The disclaimer uses Body S and `--blank-color-content-secondary`.
- The optional ListItem's primary text uses the Body M emphasis weight.

## Accessibility

Label each action by what it does. Keep keyboard order aligned with visual order. When pinning the group, keep the preceding scrollable content reachable and visible above it.

## Verification

Review the [ButtonGroup story](../../src/components/ButtonGroup/ButtonGroup.stories.tsx) for single actions, equal pairs, and multirow groups. Verify Tab order for a single-row pair with one Primary action. Check that compact Reset and Apply share the available width equally. Check the raised Floating surface in Light and Dark. At a narrow viewport, confirm that a wrapping disclaimer fits and the action area leaves enough room to reach the end of the scrollable content.

[React implementation](../../src/components/ButtonGroup/ButtonGroup.tsx) · [Styles](../../src/components/ButtonGroup/ButtonGroup.css) · [Shared verification guide](../verification.md)
