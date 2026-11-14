# Image

Pass `Image` into the List Item `lead` slot for a square image.

| Size | Dimensions | Corner radius | Figma Lead |
| --- | --- | --- | --- |
| `m` | 24 × 24 px | 8 px | Brand M |
| `l` | 40 × 40 px | 12 px | Brand L |
| `poster` | 72 × 72 px | 12 px | Poster |

Image uses the nearest radius token to each Figma value. Brand M uses
Radius/S. Brand L and Poster use Radius/L. All sizes use the same
shared CSS corner curve as Button. The 40 × 40 px Brand L image uses the
same radius and curve as [Date](date.md).

The default crop fills the square. Use `fit="scale-down"` to center logo
artwork at its intrinsic size or shrink it to fit. Supply `alt` if the
image carries information and use an empty string when the text already
describes it.

While loading, a light gray placeholder fills the image footprint and follows
its corner shape. The image fades in over 160 ms after loading and appears
immediately with reduced motion. A new URL starts a new loading state.

[Lead variants in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=209-3338)
