# Avatar

## Purpose and when to use

Identify one person with a photo or initials. Add a status when it helps the user understand that person's availability or activity.

## When to choose an alternative

Use [Avatars](Avatars.md) for a compact group preview, [Image](Image.md) for general artwork, and [FeaturedIcon](FeaturedIcon.md) for a pictogram that identifies an item or category.

## Public API and composition

```tsx
<Avatar name="Alex Morgan" src="/people/alex.jpg" />

<Avatar
  name="Alex Morgan"
  size="xl"
  status={{ kind: 'icon', icon: 'heart', color: 'red', label: 'Liked' }}
/>
```

| Prop | Use |
| --- | --- |
| `name` | Required person name. Supplies the accessible name and the default initials. |
| `src`, `initials` | Optional image URL and explicit fallback text. An empty `initials` string suppresses the fallback text. |
| `size` | `s`, `m`, `l`, or `xl` (default). |
| `tone` | Initials treatment. Use `default`, `always-inverted`, `auto`, or a palette color: `red`, `green`, `blue`, `orange`, or `yellow`. |
| `hasBorder` | Add an outer white edge when the image needs separation from its surroundings. Defaults to false. |
| `decorative` | Hide the avatar from assistive technology when adjacent text identifies the person. Defaults to false. |
| `status` | Pass a localized `label` with a dot tone (`positive`, `neutral-primary`, or `attention`), or with `kind: 'icon'`, an icon name, and a palette color on XL. |
| `style` | Optional inline styles on the avatar root. For the status edge, set `--blank-avatar-status-backing` on an ancestor of the avatar and status. |

Use Avatar as passive content, for example in a [ListItem](ListItem.md) lead. Place any action on the surrounding link or button.

## Anatomy

- A square root reserves the avatar footprint and clips the photo or initials to its rounded shape.
- The photo covers the root using `object-fit: cover`, preserving its aspect ratio and cropping to the square. The fallback centers uppercase initials with a tracking compensation.
- The optional outer edge and the status marker sit outside the photo area. The marker is a [Badge](Badge.md) dot or an XXS Badge with a filled catalog icon.

## Layout and geometry

| Size | Footprint token | Initials font size | Status dot |
| --- | --- | --- | --- |
| S | `--blank-spacing-16` | 6 px | Badge XS |
| M | `--blank-spacing-20` | 7 px | Badge XS |
| L | `--blank-spacing-24` | 8 px | Badge XS |
| XL | `--blank-spacing-40` | `--blank-typography-body-s-font-size` | Badge XS Large |

The optional avatar edge leaves the image area intact. Status sits at the lower right. On XL, the dot extends beyond the right edge by `--blank-spacing-2` and the XXS icon badge by `--blank-spacing-4`. Both align with the bottom edge and use a surface-colored edge.

## States and behavior

- While a photo loads, the root shows the neutral background at the final size. The loaded image fades in over 160 ms, or appears immediately with reduced motion. Changing the URL starts a new loading state.
- A missing or failed image shows initials. The default takes the first character of the first and last words in the name, or one character for a single word.
- `auto` maps one or two ASCII letters to a stable palette color, regardless of case. Other text keeps the default neutral treatment.
- Dots render on photos and initials at every size. Icon status renders on XL only.

## Token assignments

Avatar defaults to Full. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

| Part or state | Assignment |
| --- | --- |
| Root shape | `--blank-radius-full` with [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation). |
| Loading background and default fallback | `--blank-color-static-bg-neutral-secondary`. Default initials use `--blank-color-content-secondary`. |
| Colored and inverted fallback | Palette shade 500 or `--blank-color-static-content-black`, with `--blank-color-static-content-white` text. |
| Optional avatar edge | `--blank-stroke-s` and `--blank-color-static-content-white` in both modes. |
| Status edge | `--blank-avatar-status-backing`, with `--blank-color-layer-page` as the default. The neutral dot uses opaque `--blank-color-neutral-500`. |

Initials use the shared `--blank-font-family-body` token and a line height of 1 at every size.

## Accessibility

An informative photo uses the person's name as alt text. The initials fallback exposes the same name and hides the letters from assistive technology. Set `decorative` when adjacent text already identifies the person. A supported status marker retains its localized label even when the avatar is decorative.

## Verification

Review the [Avatar story](../../src/components/Avatar/Avatar.stories.tsx) in Light and Dark for size, photo crop, initials, optional edge, dots, and XL icon badges. When image behavior changes, exercise a slow image, a failed URL, and URL replacement. Check the fixed footprint and review the photo reveal with reduced motion. Verify the accessible name before and after fallback, and check that a decorative avatar still exposes its status label.

[React implementation](../../src/components/Avatar/Avatar.tsx) · [Shared verification guide](../verification.md)
