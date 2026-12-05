# Island

## Purpose and when to use

Group related content on a rounded, filled surface. Use it for a list or for a selector with related content, on a page or inside a Drawer.

## When to choose an alternative

Use ordinary layout when spacing alone gives the group enough separation. Use [Snackbar](Snackbar.md) for a titled message with optional actions, or [Drawer](Drawer.md) when the task needs a modal bottom sheet.

## Public API and composition

```tsx
<Island paddingBlockStart={4} paddingBlockEnd={4}>
  <ListItem primary="Billing" separator edgeToEdge />
  <ListItem primary="Payment methods" edgeToEdge />
</Island>
```

Pass children and set `paddingBlockStart` and `paddingBlockEnd` independently. Each prop accepts `0`, `4`, `8`, or `24` and maps to the matching spacing token. For another value, omit the corresponding prop and set that logical padding through `style`. Island supplies the inline inset for its content, including [ListItem](ListItem.md), [Tabs](Tabs.md), and [Segments](Segments.md).

## Anatomy

A single container paints the surface and supplies inline padding. Its children supply the content, layout between items, and any controls.

## Layout and geometry

Island uses `--blank-spacing-16` for inline padding and has zero block padding by default. ListItem rows and Tabs omit their own row padding inside Island so their outer edges align with the Segments track and the rest of the content. Set the block insets according to the first and last visible content. When the first or last child is a ListItem, set a 4 px Island inset at that edge in addition to the row’s own vertical padding.

| Adjacent content | Inset |
| --- | --- |
| ListItem at either block edge | `--blank-spacing-4` |
| [Tabs](Tabs.md) or [Segments](Segments.md) at the start in the Island story | `--blank-spacing-16` |

## States and behavior

Island is a passive surface. Its fill follows the enclosing surface context. Page is the default, and Drawer supplies the Floating assignment. Tabs and Segments own selection and panel changes when composed inside Island.

## Token assignments

- The fill reads `--blank-color-layer-island` with `--blank-color-layer-island-page` as its fallback. Drawer sets the contextual value to `--blank-color-layer-island-floating`. The Page and Floating roles can be assigned independently in Light and Dark.
- The shell uses `--blank-radius-xxxl` and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation).

## Accessibility

Island renders a generic container. Use headings, list semantics, and named controls in the content as appropriate. The surface itself adds no keyboard stop.

## Verification

Review the [Island story](../../src/components/Island/Island.stories.tsx) in Light and Dark. Compare the plain list, Tabs, and Segments on Page and inside Drawer. Check that the expected surface role applies, block insets match the composition, and ListItem rows, the first tab, and the Segments track start at the shared 16 px inline inset. Change the selected tab or segment and verify that its content updates while the Island retains its surface treatment.

In [Examples → Reminders](../../src/examples/Reminders.stories.tsx), measure 16 px from each inline edge to the ListItem row and 4 px from the block edges to the first and last row boxes. Check the example’s 16 px inset on all sides of the tag group.

[React implementation](../../src/components/Island/Island.tsx) · [Styles](../../src/components/Island/Island.css) · [Shared verification guide](../verification.md)
