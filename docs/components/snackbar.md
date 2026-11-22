# Snackbar

## Usage contract

Use Snackbar to render a titled message whose placement and lifetime
are managed by its parent. Use [Toast](toast.md) for a transient
notification or [Tooltip](tooltip.md) for a message anchored to a button.

```tsx
<Snackbar title="Sync paused" description="Reconnect to resume syncing." />
```

- Pass `title` and optional `description`. The defaults are
  `layout="vertical"` and `fit="relaxed"`. Use `horizontal` for at
  most one action beside the message or `hug` for a content-sized surface.
- Pass `onDismiss` to show Close and remove the message in the callback.
  The close label defaults to “Dismiss”. Supplying `actions` takes priority
  over Close.
- Provide an understandable text title. The parent owns any announcement
  needed when the message appears dynamically.

[React API](../../src/components/Snackbar/Snackbar.tsx) ·
[Storybook examples](../../src/components/Snackbar/Snackbar.stories.tsx)

## Design and implementation

Snackbar renders an informational surface with a title, optional description,
accessories, and actions. It uses the Island Page layer color. The caller supplies
elevation when the context requires it. The title and description use Body M at 16/24 px. The title
uses Emphasis, and the description uses Regular. GhostButton M uses its
standard 16/20 px text style.
The description follows the title with zero extra spacing.
Text uses the browser’s default line wrapping.
Pass `titleBadge` for an optional static Badge XS. It sits 8 px after the
title and aligns with the first line if the title wraps.

Vertical places actions below the body. Horizontal puts them beside the body
at a standard width of 390 px and supports at most one action button. Hug
places actions after the body and sizes the card to its content.
Both fixed-width layouts shrink to fit the container.
Relaxed, Normal, and Tight use 16, 12, and 8 px insets and the matching corner
radii from the Figma variants. The text block always adds 4 px on each inline
side. The gap between a leading accessory and the text block is 4 px smaller
than the base body gap.
GhostButton adds 4 px inline and 2 px block padding in every layout.
Place action icons after the label using `trailingIcon`.
Use a text-only Dismiss action. The close icon belongs to the standalone
upper-right button.
Vertical uses a 12 px row gap. Horizontal and Hug reserve a 12 px gap
between the body and actions. The action row uses an
8 px gap between controls. Use the shared touch-target class on actions that need a 48 px coarse-pointer
target without enlarging the action row. The leading Icon uses Content
Tertiary, matching the ListItem Lead. The trailing accessory uses Content
Secondary.
Pass an [Image](image.md) with `size={48}` to `leading` for a square
48 × 48 px thumbnail. It matches the combined height of a one-line title
and one-line description.

Pass `onDismiss` to show a 24 px close button at the upper-right edge,
aligned with the first text line. It uses the filled `circle-x` icon in
Primary content color at 20% opacity and has a 48 px touch target on
coarse pointers. Callers can supply an
accessible `dismissLabel` and control removal through the callback. When
`actions` is present, Snackbar renders the action area and suppresses Close.

Toast uses the same surface with a thin outline inside Sonner.
[Tooltip](tooltip.md) anchors the surface to a trigger and adds a pointer.

The Snackbar story aligns each card at the start of the demo column. It uses the standard Storybook page background. It shows each combination of icon, description, and
action, close button, or neither for every layout at Relaxed fit. The close
button removes its card. The action buttons illustrate the layouts.
Vertical shows View with a trailing icon alongside a
text-only Dismiss. Horizontal shows a single View action with a trailing icon.
