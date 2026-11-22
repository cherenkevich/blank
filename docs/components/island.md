# Island

## Usage contract

Use Island to group content on a filled, rounded surface. Place content in
its children. Use `edgeToEdge` for ListItem rows so the Island provides their
24 px inline inset.

```tsx
<Island paddingBlockStart={8} paddingBlockEnd={8}>
  <ListItem primary="Billing" separator edgeToEdge />
  <ListItem primary="Payment methods" edgeToEdge />
</Island>
```

[React API](../../src/components/Island/Island.tsx) ·
[Storybook examples](../../src/components/Island/Island.stories.tsx)

## Design and implementation

Island uses Radius XXXL and shared corner smoothing. It resolves its fill
from the surrounding surface context. On a page it uses Island Page.
Inside Drawer it uses Island Floating. It provides 24 px inline padding.
Both roles default to Neutral 300 at 20% in Light and Neutral 500 at 10%
in Dark, matching the published theme.
Set `paddingBlockStart` and `paddingBlockEnd` independently based on the
first and last visible content. Both default to 0.

| Position | Content | Padding |
| --- | --- | ---: |
| Start | ListItem | 8 px |
| Start | Tabs or Segments | 24 px |
| End | ListItem | 8 px |

For other compositions, choose the inset that fits each edge. The props
accept 0, 8, and 24. Use the corresponding logical padding in `style` for
other values.

## Verification

- In both modes, check that the bundled and published Island roles resolve
  to the same translucent neutral fills on Page and Floating.

- Check the plain list, Tabs, and Segments in both themes. Confirm that
  changing the selected view changes the rows. Check the 24 px inset above
  Tabs and Segments, the 8 px gap between either control and its list,
  and the 8 px insets above a plain list and below each list.
- Open each example in Drawer and verify that it uses the same inset and
  radius with the floating island fill. The Island starts immediately after
  the header wrapper.
