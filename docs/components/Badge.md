# Badge

## Purpose and when to use

Annotate an item or control with a category, status, or count. Choose a full label for readable text and optional accessories, a compact label or count for tight spaces, or a dot when the surrounding context explains the status.

## When to choose an alternative

Use [Counter](Counter.md) for a standalone numeral such as a row number. Use [Button](Button.md) for a primary action. When a host component exposes an indicator prop, pass the marker through that prop so the host controls its placement.

## Public API and composition

```tsx
<Badge label="Beta" />
<Badge kind="compact-label" value="New" />
<Badge kind="count" value="99+" label="102 unread updates" />
<Badge kind="dot" tone="positive" label="Online" />
```

| Form | API |
| --- | --- |
| Full label | `label`, optional `avatar`, `leadingIcon`, `trailingIcon`, and a count or dot `marker`. Use XS through XL. M is the default. |
| Icon or avatar only | Pass `icon` or `avatar` and `accessibleLabel`. At XXS, pass one icon and `accessibleLabel`. XXS is static. |
| Marker | Use `kind="count"` with a number or formatted string, `kind="compact-label"` with a short string, or `kind="dot"`. Markers default to M and `attention`. |
| Action | Use `onClick` for a badge-specific action or `dismiss={{ label, onDismiss }}` for removal. Dismiss can also take a custom icon. The feature owns the action or removal. |

For a native radio or checkbox, place a static label badge inside the input's wrapping label. For standalone or embedded markers, use `hasBorder` when a separating edge helps and set `--blank-badge-marker-backing` at the surrounding surface when needed.

## Anatomy

A full label badge can contain an Avatar, a leading icon, text, a marker, a trailing icon, and a dismiss glyph, in that order. An icon-only badge centers its single asset. A marker is its own compact surface with text or a dot. A trailing native button contains the dismiss glyph.

## Layout and geometry

| Full badge size | Block size | Embedded marker default |
| --- | --- | --- |
| XXS | `--blank-spacing-16` | Single icon only |
| XS | `--blank-spacing-20` | XS |
| S | `--blank-spacing-24` | S |
| M | 28 px | S |
| L | `--blank-spacing-32` | M |
| XL | Minimum of `--blank-spacing-32` + `--blank-spacing-4` | M |

A single decimal digit in a count has equal width and height. S is 18 px, or 16 px inside a size S label badge. M is 20 px. Longer counts retain their horizontal padding and grow with the text. Use shared corner smoothing. Where an Avatar leads or a marker ends a label badge, align its inset to half the difference between the accessory size and badge height, with the size-specific adjustments in [Badge.css](../../src/components/Badge/Badge.css). A full badge label stays on one line and truncates with an ellipsis when space runs out. Label-only XS uses `--blank-spacing-6` for inline padding. Marker dimensions and text padding are defined in [BadgeMarker.css](../../src/components/Badge/BadgeMarker.css).

## States and behavior

- XS and XS Large markers show a solid dot even when given a text value. S and M show text for text kinds and draw a contrasting center for the dot kind.
- Format compact values such as `99+` at the call site, where the meaning and full count are known.
- An `onClick` badge renders as a native button. Press scales it to 97%, with 100 ms to compress and 160 ms to return. Visible keyboard focus tints its surface. The dismiss button occupies a square at the trailing edge with sides equal to the badge height. The position of the glyph follows the same accessory spacing and trailing inset as before the square target was introduced. Hover fades the glyph from 30% to 50% opacity over 100 ms. Visible keyboard focus outlines the square and shows the glyph at full opacity. Reduced motion skips both transitions.

## Token assignments

Badge and Badge marker default to Full and can be changed independently. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

| Treatment | Assignment |
| --- | --- |
| Default and `light` alias | Transparent surface and an outer edge using `--blank-stroke-s` and `--blank-color-border-separator`. |
| `filled` / `inverted` | Filled uses Neutral Tertiary with Content Primary. Inverted uses Neutral Primary with Content Inverted Primary. |
| `always-inverted` | Static neutral primary background and static inverted primary text. The white edge uses `--blank-stroke-xs`, `--blank-opacity-30` in Light, and a local opacity of 12.5% in Dark. |
| `colored` | Shared Avatar palette with static white text. Full badges use shade 500. XXS uses shade 600, or 700 for Yellow. |
| Markers | Attention, Action Primary, Positive, and Neutral Primary use the corresponding danger, action, positive, and neutral background roles. S and M marker text uses Body XS Emphasis. |

## Accessibility

Give informational dots a localized `label`, and use the label to add context to counts where needed. Text values remain available to assistive technology in compact sizes, using the provided label or value. Supply `accessibleLabel` for icon-only and avatar-only badges. Give the dismiss action a specific label, such as “Remove Design tag.”

## Verification

Review the [Badge story](../../src/components/Badge/Badge.stories.tsx) in Light and Dark. Compare counts 1, 3, 99 and 99+ in S and M. Check full and compact layouts, embedded markers, and color treatments. For action changes, verify that the trailing square matches the badge height at every size and that clicking elsewhere on a dismissible badge leaves it in place. Move the pointer from the label into the square and check that only the glyph changes opacity. Verify keyboard activation and focus in Light, Dark, and forced colors, and check reduced motion. Verify accessible names for icon-only badges, informational dots, and text rendered as a dot.

[React implementation](../../src/components/Badge/Badge.tsx) · [Shared verification guide](../verification.md)
