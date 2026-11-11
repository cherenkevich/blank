# Badge

Badge uses the [Chip in Figma](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=232%3A1013)
as its reference. It supports XS (20 px), S (24 px), M (28 px), and L (32 px),
with Default, Light, Inverted, and Always Inverted palettes.

The text layout accepts an Avatar, leading and trailing icons, an Indicator,
and an optional dismiss button. An icon-only Badge takes an accessible label
and becomes a button when given an `onClick` handler. The surrounding feature
owns removal and other actions. Icons are passed as React nodes. The SVGs
used in Storybook are examples for this component while the shared icon
library is being prepared.

Avatar is 20 px in L, 16 px in M and S, and 12 px in XS. L uses
Avatar M for more presence. Badge L uses Indicator M. Badge M, S, and XS
use Indicator S. Indicator keeps the dimensions for its digit, inner dot,
or solid signal variant. When Avatar
leads or Indicator ends the row, its outer inset equals half the
difference between Badge height and that element's height. The gap from Avatar to the label is 6, 5, 4, and 3 px from L through XS.
The gap from the label to Indicator is 6, 6, 5, and 4 px.

The Badge Variants story collects all examples on one page.

Pass `onClick` to make a text or icon-only Badge a native button. A
dismissible text Badge keeps its separate remove button. Both actions
scale to 97% on press and return in 160 ms. Reduced motion skips the scale.
