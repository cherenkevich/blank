# Image

Pass `Image` into the List Item `lead` slot for a square image.

| Size | Dimensions | Corner radius | Figma Lead |
| --- | --- | --- | --- |
| `m` | 24 × 24 px | 7.2 px | Brand M |
| `l` | 40 × 40 px | 12 px | Brand L |
| `poster` | 72 × 72 px | 12 px | Poster |

Brand M scales the 40 px Brand L artwork and its radius to 60%.
Brand L and Poster use the Radius/L token at its full value.
Image uses the same shared CSS corner curve as Button,
with the Figma radius values.

The default crop fills the square. Use `fit="scale-down"` to center logo
artwork at its intrinsic size or shrink it to fit. Supply `alt` if the
image carries information and use an empty string when the text already
describes it.

[Lead variants in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=209-3338)
