# Island

## Purpose and when to use

Group related content on a rounded, filled surface. Use it for a list or for a selector with related content, on a page or inside a Drawer.

## When to choose an alternative

Use ordinary layout when spacing alone gives the group enough separation. Use [Snackbar](Snackbar.md) for a titled message with optional actions, or [Drawer](Drawer.md) when the task needs a modal bottom sheet.

## Public API and composition

```tsx
<Island paddingBlockStart={8} paddingBlockEnd={8}>
  <ListItem primary="Billing" separator edgeToEdge />
  <ListItem primary="Payment methods" edgeToEdge />
</Island>
```

Pass children and set `paddingBlockStart` and `paddingBlockEnd` independently. Each prop accepts `0`, `8`, or `24` and maps to the matching spacing token. For another value, omit the corresponding prop and set that logical padding through `style`. Use `edgeToEdge` on [ListItem](ListItem.md) rows so Island supplies their inline inset.

## Anatomy

A single container paints the surface and supplies inline padding. Its children supply the content, layout between items, and any controls.

## Layout and geometry

Island uses `--blank-spacing-24` for inline padding and has zero block padding by default. Set the block insets according to the first and last visible content.

| Adjacent content | Inset |
| --- | --- |
| ListItem at either block edge | `--blank-spacing-8` |
| [Tabs](Tabs.md) or [Segments](Segments.md) at the start | `--blank-spacing-24` |

## States and behavior

Island is a passive surface. Its fill follows the enclosing surface context. Page is the default, and Drawer supplies the Floating assignment. Tabs and Segments own selection and panel changes when composed inside Island.

## Token assignments

- The fill reads `--blank-color-layer-island` with `--blank-color-layer-island-page` as its fallback. Drawer sets the contextual value to `--blank-color-layer-island-floating`. The Page and Floating roles can be assigned independently in Light and Dark.
- The shell uses `--blank-radius-xxxl` and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation).

## Accessibility

Island renders a generic container. Use headings, list semantics, and named controls in the content as appropriate. The surface itself adds no keyboard stop.

## Verification

Review the [Island story](../../src/components/Island/Island.stories.tsx) in Light and Dark. Compare the plain list, Tabs, and Segments on Page and inside Drawer. Check that the expected surface role applies, block insets match the composition, and rows align without doubled inline padding. Change the selected tab or segment and verify that its content updates while the Island retains its surface treatment.

[React implementation](../../src/components/Island/Island.tsx) · [Styles](../../src/components/Island/Island.css) · [Shared verification guide](../verification.md)
