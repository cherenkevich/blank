# Separator

## Purpose and when to use

Add a decorative horizontal rule between rows or groups when a visible edge helps distinguish them.

## When to choose an alternative

Use spacing or a [SectionHeader](SectionHeader.md) when the layout or a heading can clarify the grouping. Use a native `hr` when the break itself carries meaning in prose.

## Public API and composition

```tsx
<Separator variant="no-bleed" />
<ListItem primary="Billing" separator />
```

Pass `variant` to choose the standalone insets. The default is `full-width`. Use the [ListItem](ListItem.md) `separator` prop to follow the actual text column, including when the leading assets vary in width. Pass a named variant to override the row's automatic alignment. Omit the divider after the last row in a group.

## Anatomy

One decorative block renders the line. ListItem, SectionHeader, and [Menu](Menu.md) own its placement in their respective layouts.

## Layout and geometry

| Variant | Inline start | Inline end |
| --- | --- | --- |
| `no-bleed` | Zero | Zero |
| `full-width` | `--blank-spacing-24` | `--blank-spacing-24` |
| `left-20` | Base inset + `--blank-spacing-24` lead + `--blank-spacing-12` gap | Base inset |
| `left-36` | Base inset + `--blank-spacing-40` lead + `--blank-spacing-12` gap | Base inset |

The base inset is `--blank-spacing-24`. The named left variants use logical inline start, so their placement mirrors in RTL. ListItem's automatic separator follows the row grid and can account for both leading slots.

## States and behavior

The line is static. Its color follows the active mode.

## Token assignments

Thickness uses `--blank-stroke-xs` and color uses `--blank-color-border-separator`. The parent owns any surrounding vertical spacing or opacity.

## Accessibility

Separator is hidden from assistive technology and adds no keyboard stop. Use headings or semantic groups when their relationship needs to be conveyed.

## Verification

Review the [Separator story](../../src/components/Separator/Separator.stories.tsx) in Light and Dark. Check that ListItem dividers start at the text column across the lead sizes shown in the demo. When changing standalone insets, verify all four variants in LTR and RTL. Check SectionHeader and Menu placement when changing shared line styles.

[React implementation](../../src/components/Separator/Separator.tsx) · [Styles](../../src/components/Separator/Separator.css) · [Shared verification guide](../verification.md)
