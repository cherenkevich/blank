# FeaturedIcon

## Purpose and when to use

Identify an item or category with a filled catalog pictogram on a circular surface. Use it as a visual accent, for example at the start of a [ListItem](ListItem.md).

## When to choose an alternative

Use [Icon](Icon.md) for a glyph within text or a control, [Avatar](Avatar.md) to identify a person, and [Button](Button.md) for an icon-only action.

## Public API and composition

```tsx
<FeaturedIcon name="email-2" />
<FeaturedIcon name="map-pin" size={56} color="blue" label="Location" />
```

Pass a catalog `name`. Use `size={40}` (default), `size={56}`, or `size={80}`. The legacy `size={72}` also selects the 80 px variant. Omit `color` for the theme-aware treatment. Use `black`, `neutral`, or `red`, `green`, `blue`, `orange`, or `yellow` for a fixed color treatment.

## Anatomy

A nonshrinking square surface centers a filled Icon. The outer shape uses Radius Full and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation). The pictogram inherits the surface's foreground.

## Layout and geometry

| Size prop | Surface on both axes | Glyph on both axes |
| --- | --- | --- |
| `40` | `--blank-spacing-40` | `--blank-typography-body-s-line-height-compact` |
| `56` | `--blank-spacing-56` | `--blank-typography-body-l-line-height` |
| `80` | `--blank-spacing-80` | `--blank-spacing-32` |

## States and behavior

FeaturedIcon is static. It suppresses text selection and has no independent activation or focus state. A surrounding control owns any action.

## Token assignments

FeaturedIcon defaults to Full. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

| Treatment | Background | Foreground |
| --- | --- | --- |
| Default | `--blank-color-bg-neutral-tertiary` | `--blank-color-content-primary` |
| Black | `--blank-color-static-content-black` | `--blank-color-static-content-white` |
| Neutral or palette color | The selected shade 500 primitive | `--blank-color-static-content-white` |

## Accessibility

FeaturedIcon is decorative by default. Supply `label` when the pictogram provides information beyond the nearby text. The component exposes a labeled image in that case.

## Verification

Review the [Featured Icon story](../../src/components/FeaturedIcon/FeaturedIcon.stories.tsx) in Light and Dark. Check the centering, filled glyph, and foreground contrast at all three sizes. Confirm that the default treatment follows the mode and the explicit palette colors stay fixed. Check the accessible name when a label is supplied. In the [Separator story](../../src/components/Separator/Separator.stories.tsx), check that the 80 px ListItem lead places the divider 116 px from the start.

[React implementation](../../src/components/FeaturedIcon/FeaturedIcon.tsx) · [Styles](../../src/components/FeaturedIcon/FeaturedIcon.css) · [Shared verification guide](../verification.md)
