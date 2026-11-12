# Badge

Badge uses the [Chip in Figma](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=232%3A1013)
as its reference. It supports XS (20 px), S (24 px), M (28 px), and L (32 px),
with Default, Light, Inverted, and Always Inverted palettes. Light uses a
transparent surface and a 0.5 px separator outline in both themes. Always
Inverted has an outer 0.5 px white outline at 30% opacity in Light and
12.5% in Dark, where it matches the separator over the page background.

The text layout accepts an Avatar, leading and trailing icons, an Indicator,
and an optional dismiss button. An icon-only Badge takes an accessible label
and becomes a button when given an `onClick` handler. The surrounding feature
owns removal and other actions. Pass the shared Icon to the center,
leading, or trailing slot. Icons are 12 px in XS and 16 px in S, M, and L.
A dismissible Badge uses the catalog's `cross-medium` at 30% opacity.
The dismiss button follows the trailing icon when both are present. Its
hit area is square, with each side equal to the badge height.

Avatar is 20 px in L, 16 px in M and S, and 12 px in XS. L uses
Avatar M for more presence. Badge L uses Indicator M. Badge M, S, and XS
use Indicator S. Indicator keeps the dimensions for its text, inner dot,
or solid signal variant. When Avatar
leads or Indicator ends the row, its outer inset equals half the
difference between Badge height and that element's height. The gap from Avatar to the label is 6, 5, 5, and 4 px from L through XS.
The gap from the label to Indicator is 6, 6, 6, and 5 px. A trailing text
Indicator in Badge L gets 1 px of extra outer inset. In XS and S, assets
adjacent to the label get 1 px more space on the label side.

Use the leading asset from the text badge in its compact round form.
Pass the same `avatar` or pass the leading Icon as `icon`. The Badge
Variants story pairs the forms for badges with a leading asset.

Pass `onClick` to make a text or icon-only Badge a native button. The
Badge button tints its background on press. A dismissible text Badge
keeps a separate remove button with a transparent background on press.

When a Badge is the visible label for a native radio or checkbox, place
it directly inside the input's wrapping label. The press tint appears
immediately and fades out over 100 ms on release. The tone can switch
immediately while the tint fades. Reduced motion skips the fade.
