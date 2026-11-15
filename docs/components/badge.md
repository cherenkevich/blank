# Badge

Badge uses the [Chip in Figma](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=232%3A1013)
as its reference. It supports XS (20 px), S (24 px), M (28 px), and L (32 px),
with Default, Light, Inverted, Always Inverted, and Colored palettes. Light uses a
transparent surface and a 0.5 px separator outline in both themes. Always
Inverted has an outer 0.5 px white outline at 30% opacity in Light and
12.5% in Dark, where it matches the separator over the page background.

Set `tone="colored"` and pass a `color` from the shared Avatar palette.
Colored badges use shade 500 with white content in both themes. The
Storybook example picks a different color for each size on mount and
shares it between each full and compact pair.

A label-only Badge XS has 6 px of horizontal padding on each side,
matching text Indicator S.

The text layout accepts an Avatar, leading and trailing icons, an Indicator,
and an optional dismiss button. An icon-only Badge takes an accessible label
and becomes a button when given an `onClick` handler. The surrounding feature
owns removal and other actions. Pass the shared Icon to the center,
leading, or trailing slot. Icons are 12 px in XS and 16 px in S, M, and L.
A dismissible Badge uses the catalog's filled `circle-x` at 30% opacity.
The dismiss icon is 18 px in L. In S, the dismiss slot ends 5 px from
the inline-end edge.
The cross follows the trailing icon when both are present. A badge with
only a leading asset and a cross keeps its height and expands to fit both.
The entire badge is the remove target.

Avatar is 20 px in L, 16 px in M and S, and 12 px in XS. L uses
Avatar M for more presence. Badge L uses Indicator M. Badge M, S, and XS
use Indicator S. Indicator keeps the dimensions for its text, inner dot,
or solid signal variant. When Avatar
leads or Indicator ends the row, its outer inset equals half the
difference between Badge height and that element's height. The gap from Avatar to the label is 7, 7, 6, and 5 px from L through XS.
The gap from the label to Indicator is 7, 8, 7, and 6 px. A trailing
Indicator gets 1 px of extra outer inset in M and S. In L, the extra
inset applies to text Indicators.

Use the leading asset from the text badge in its compact form.
Pass the same `avatar` or pass the leading Icon as `icon`. The Badge
Variants story pairs the forms for badges with a leading asset.

Pass `onClick` to make a text or icon-only Badge a native button. Pressing
the main action scales the badge to 97% in 100 ms and returns it to full
size in 160 ms with the same ease-out as Button. Reduced motion skips
the scale. Use `dismiss` to make the entire badge one remove button, or
`onClick` for a different action.

When a Badge is the visible label for a native radio or checkbox, place
it directly inside the input's wrapping label. The badge scales on press
while the label remains the activation area.
