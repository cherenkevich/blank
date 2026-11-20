# Image

## Usage contract

Use Image for a thumbnail, poster, or full-width visual. Use
[Avatar](avatar.md) to identify a person or [Payment](payment.md) for a
catalog payment logo.

```tsx
<Image src="/covers/park.jpg" alt="Trees around the park entrance" size="m" ratio={3 / 4} />
```

- Pass `src` and `alt`. Describe the information carried by the image,
  or pass an empty string for a decorative image.
- Choose a named size, a pixel width, or `size="full-width"`. Where
  supported, `ratio` is width divided by height. The frame reserves space
  before the image loads.
- Use the default `fit="cover"` for a cropped image or
  `fit="scale-down"` to center an image such as a logo without cropping it.

[React API](../../src/components/Image/Image.tsx) ·
[Storybook examples](../../src/components/Image/Image.stories.tsx)

## Design and implementation

Pass `Image` into the ListItem `lead` slot for a square or portrait thumbnail.

| Size | Dimensions | Corner radius | Figma Lead |
| --- | --- | --- | --- |
| `s` (default) | 24 × 24 px | 8 px | Brand M |
| `m` | 40 px wide, square by default | 12 px | Brand L (square) |
| `l` | 56 px wide, square by default | 12 px | |
| `xl` | 72 px wide, square by default | 12 px | Poster (square) |
| `full-width` | Container width × ratio-derived height | 16 px | |

Size S uses Radius/S. Sizes M, L, and XL use Radius/L. All sizes use the same
shared CSS corner curve as Button. Size M uses the same radius and curve
as [Date](date.md).

Pass a positive whole number to `size` for a custom width in pixels, such as
`size={48}`. Numeric sizes use Radius/L and are square by default.
Use `ratio` with sizes M, L, XL, and numeric widths for portrait thumbnails.
Use `size="full-width"` for a standalone image that fills its container and
uses Radius/XL. In these sizes, `ratio` is width divided by height and defaults
to `1`. The frame reserves its height before the image loads.

The default crop fills the frame. Use `fit="scale-down"` to center logo
artwork at its intrinsic size or shrink it to fit. Supply `alt` if the
image carries information and use an empty string when the text already
describes it.

While loading, a light gray placeholder fills the image footprint and follows
its corner shape. The image fades in over 160 ms after loading and appears
immediately with reduced motion. A new URL starts a new loading state.

[Lead variants in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=209-3338)
