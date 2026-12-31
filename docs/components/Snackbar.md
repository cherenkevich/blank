# Snackbar

## Purpose and when to use

Show a titled informational message with optional supporting text, accessories, and actions. The parent places the message and controls how long it stays visible. Use it directly in the page’s content flow for inline notices and banners. Toast and Tooltip compose this surface.

## When to choose an alternative

Use [Toast](Toast.md) when the message belongs in the shared transient viewport or [Tooltip](Tooltip.md) when it needs to open next to a trigger.

## Public API and composition

```tsx
<Snackbar
  title="Sync paused"
  description="Reconnect to resume syncing."
  actions={<GhostButton label="Reconnect" hasChevron={false} onClick={reconnect} />}
/>
```

Pass `title` with optional `description`, `leading`, and `trailing`. Use `titleBadge` for a static Badge after the title. Set `layout` to `vertical` (default), `horizontal`, or `hug`. Set `fit` to `relaxed` (default), `normal`, or `tight` for surface density.

For an inline notice, set `tone` to show a decorative status icon. Pass an explicit `leading` accessory to override that icon. With neither prop, the leading slot is empty. Use `actions` for explicit controls. Use `onDismiss` for the standalone Close button and `dismissLabel` to name it when the default “Dismiss” needs context. Actions take precedence over Close. The caller removes the message in the callback.

## Anatomy

The surface contains a body with optional leading and trailing accessories, a title, and an optional description. An action area sits below or beside the body. When rendered, Close sits in the upper inline-end corner.

## Layout and geometry

| Layout | Placement |
| --- | --- |
| Vertical | Actions below the body. Use for multiple actions. |
| Horizontal | At most one action beside the body. |
| Hug | Actions beside the body, with the surface sized to its content. |

Vertical and Horizontal fill the available width. Hug sizes to the content. The containing layout sets any width limit. The body-to-actions gap uses `--blank-spacing-12`, and actions use `--blank-spacing-8` between controls. A title Badge XS aligns with the first line and uses `--blank-spacing-8` after the title. The description follows without an added gap.

The text block adds `--blank-spacing-4` on each inline side. The gap from the leading accessory to the text is one `--blank-spacing-4` step smaller than the base body gap. For a square lead thumbnail, use [Image](Image.md) with `size={48}` to match a one-line title and description. GhostButton actions use `--blank-spacing-2` block and `--blank-spacing-4` inline padding and may wrap. Place optional action icons after the label. Use text-only Dismiss in the action area.

## States and behavior

The caller owns visibility and action outcomes. With `onDismiss` and no actions, Snackbar reserves room for the corner button so it stays clear of the first line. Hover fades the Close glyph from 20% to 40% opacity over 100 ms. Reduced motion switches opacity immediately. The message uses normal browser wrapping. Toast and Tooltip can reuse the surface while supplying their own lifecycle and placement.

## Token assignments

| Fit | Surface inset | Body gap |
| --- | --- | --- |
| Relaxed | `--blank-spacing-16` | `--blank-spacing-12` |
| Normal | `--blank-spacing-12` | `--blank-spacing-8` |
| Tight | `--blank-spacing-8` | `--blank-spacing-4` |

All fits use the shared 48 px Auto cap (12 px at 100%). Wrapping and extra rows leave the radius unchanged. Full rounds the ends at every fit. Toast inherits this setting. Use Island and shared corner smoothing. The title uses Body M Emphasis and Content Primary. The description uses Body M Regular and Content Secondary. A direct leading Icon uses Content Secondary. The trailing accessory inherits Content Secondary. Close uses the filled `circle-x` glyph and Content Primary at `--blank-opacity-20` at rest and `--blank-opacity-40` on hover. The caller supplies elevation as needed.

| Tone | Default leading icon | Foreground |
| --- | --- | --- |
| `neutral` | `circle-info` | Content Secondary |
| `warning` | `exclamation-triangle` | Content Warning Primary |
| `critical` | `exclamation-triangle` | Content Danger Primary |
| `positive` | `circle-check` | Content Positive Primary |

## Accessibility

Convey the status in text so it is clear independently of the icon or its color. Give the message a clear title and name each action by what it does. The parent supplies a live announcement when a dynamic message requires one. Close automatically uses the shared coarse-pointer target. Apply `blank-touch-target` to other actions that need an enlarged target without changing the layout.

## Verification

Review the [Snackbar story](../../src/components/Snackbar/Snackbar.stories.tsx) in Light and Dark. Check the four inline notice tones, icon and foreground, and dismissal. Check all three layouts with and without accessories, description, actions, and Close. Verify that actions suppress Close, Close removes only its own card, and title badges and actions remain legible at narrow widths. Check keyboard activation, wrapping, and coarse-pointer targets when changing the action area. Hover Close and verify that only the glyph changes opacity.

[React implementation](../../src/components/Snackbar/Snackbar.tsx) · [Styles](../../src/components/Snackbar/Snackbar.css) · [Shared verification guide](../verification.md)
