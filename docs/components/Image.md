# Image

## Purpose and when to use

Show a thumbnail, poster, or full-width visual. Use a fixed or ratio-based frame when space must be reserved before loading. Use a consistent image width within a list group to keep text and separators aligned.

## When to choose an alternative

Use [Avatar](Avatar.md) to identify a person, [Flag](Flag.md) for a catalog flag, and [Payment](Payment.md) for a catalog payment logo.

## Public API and composition

```tsx
<Image src="/covers/park.jpg" alt="Trees around the park entrance" size="m" ratio={3 / 4} />
```

Pass `src` and `alt`. Choose a named size, a positive whole-number width in CSS pixels, or `size="full-width"`. Size S is the default. Use `ratio` as width divided by height with M, L, XL, numeric widths, or full width. Fixed widths default to a square. Full width without a ratio follows the image’s intrinsic proportions. Within an explicit frame, use the default `fit="cover"` for a crop or `fit="scale-down"` to center artwork without cropping or enlarging it.

Pass Image to the [ListItem](ListItem.md) lead for a square or portrait thumbnail. The optional `style` applies to the image element.

## Anatomy

A frame contains a decorative placeholder and a native image. The frame and image share their corner shape. Fixed square images reserve their dimensions through native image attributes. Ratio-based images use an aspect-ratio frame filled by the image.

## Layout and geometry

| Size | Width | Auto radius |
| --- | --- | --- |
| S | `--blank-spacing-24`, square | 6 px |
| M | `--blank-spacing-40` | 10 px |
| L | `--blank-spacing-56` | Radius L |
| XL | 72 px | Radius L |
| Numeric | Caller-supplied width | Derived from width |
| Full width | Container width | Radius XL |

Sizes S, M, and L follow the shared width tokens. Fixed square images retain native dimension attributes as a fallback before CSS loads. Size M shares the same default width and corner treatment as [Date](Date.md). Full width derives its height from the image’s intrinsic proportions unless the caller supplies a ratio. Supply a ratio when the layout must reserve height before the browser knows the image dimensions.

## States and behavior

- While loading, the placeholder fills the reserved area. The image fades in over 160 ms after loading, or appears immediately with reduced motion.
- Changing `src` starts a new loading state. On error, the placeholder clears and the native image exposes its fallback.
- An invalid numeric width falls back to size S. An explicitly supplied invalid ratio falls back to a square.

## Token assignments

Auto uses the nominal width for fixed frames. Full rounds the entire frame. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

The placeholder uses `--blank-color-static-bg-neutral-secondary`. The frame and image use the assigned radius token and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation).

## Accessibility

Describe the information conveyed by the image in `alt`. Use an empty string for decoration or when adjacent text already conveys the same information. A surrounding control owns any action and its accessible name.

## Verification

Review the [Image story](../../src/components/Image/Image.stories.tsx) in Light and Dark. Check square and portrait thumbnails and both frame fit options. Verify a non-square full-width image retains its proportions without a ratio, and verify that an explicit ratio reserves height before load. For loading changes, exercise a slow image, a failed URL, and a replacement URL. Confirm the frame stays steady and verify the reveal with reduced motion. For geometry changes, check alignment in a ListItem group.

[React implementation](../../src/components/Image/Image.tsx) · [Styles](../../src/components/Image/Image.css) · [Shared verification guide](../verification.md)
