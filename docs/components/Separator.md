# Separator

## Purpose and when to use

Add a decorative horizontal rule between rows or groups when a visible edge helps distinguish them.

## When to choose an alternative

Use spacing or a [Subheading](Subheading.md) when the layout or a heading can clarify the grouping. Use a native `hr` when the break itself carries meaning in prose.

## Public API and composition

```tsx
<ListItem primary="Billing" />
<Separator />
<ListItem primary="Shipping" />

```

Place `<Separator />` directly between blocks. It spans the available width and adds no height. A flex or grid parent still applies its gap to each child. Use `position="top"` or `position="bottom"` when the line belongs to a container edge. Render Separator as the last child of that container and give the container `position: relative` or another positioning context. The line is absolutely positioned, takes no layout space, and leaves hit testing to the container. Omit `position` for a standalone line in normal flow.

Pass `variant` to choose the inline insets. The default is `no-bleed`. Between [ListItems](ListItem.md), use `separator` to align the line to the primary content column. Alignment follows both leading slots and their gaps. Use a named variant only when the composition specifies a different inset. Omit the divider after the last row in a group.

## Anatomy

A zero-height relative block anchors an absolute pseudo-element. The line ends at the flow boundary. Painting a double-thickness box at half scale keeps the layout on whole pixels without accumulating fractional row offsets. ListItem and Subheading anchor it to their bottom edges. [Menu](Menu.md) centers a standalone line in a group-spacing band.

## Layout and geometry

| Variant | Inline start | Inline end |
| --- | --- | --- |
| `no-bleed` | Zero | Zero |
| `full-width` | `--blank-spacing-24` | `--blank-spacing-24` |
| `left-20` | Base inset + `--blank-spacing-24` lead + `--blank-spacing-12` gap | Base inset |
| `left-36` | Base inset + `--blank-spacing-40` lead + `--blank-spacing-12` gap | Base inset |

Edge placement anchors the line to the container’s block-start or block-end edge. Use `no-bleed` to span both inline edges. The base inset is `--blank-spacing-24`. The named left variants use logical inline start, so their placement mirrors in RTL. ListItem's automatic separator follows the row grid and can account for both leading slots.

## States and behavior

The line is static. Its color follows the active mode.

## Token assignments

Thickness uses `--blank-stroke-xs` and color uses `--blank-color-border-separator`. The parent owns any surrounding vertical spacing or opacity.

## Accessibility

Separator is hidden from assistive technology and adds no keyboard stop. Use headings or semantic groups when their relationship needs to be conveyed.

## Verification

Review the [Separator story](../../src/components/Separator/Separator.stories.tsx) in Light and Dark. Check that ListItem dividers start at the primary content column across the lead sizes shown in the demo. In [Reminders](../../src/examples/Reminders.stories.tsx), compare the single-lead browsing rows and two-lead editing rows. When changing standalone insets, verify all four variants in LTR and RTL. Verify both anchored edges in a positioned container, that the line is 0.5 CSS px tall, and that adding it preserves the container height. Check Subheading bottom placement and Menu centering when changing shared line styles. Compare adjacent edge lines for consistent rendering at high device pixel ratios in [Reminders](../../src/examples/ReminderListDetail.tsx).

[React implementation](../../src/components/Separator/Separator.tsx) · [Styles](../../src/components/Separator/Separator.css) · [Shared verification guide](../verification.md)
