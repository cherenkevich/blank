# Flag

## Purpose and when to use

Show a country, region, language, or other flag from the Square Flags catalog. Use it as a compact visual cue, for example in a [ListItem](ListItem.md) lead.

## When to choose an alternative

Use [Image](Image.md) for artwork outside the catalog and [Icon](Icon.md) for a generic symbol. Use a visible name when the country, region, or language needs to be identifiable without recognizing the flag.

## Public API and composition

```tsx
<Flag code="cz" alt="Czechia" />
<Flag code="language/en" />
```

Pass a catalog `code`, including its prefix when present, such as `language/en` or `other/un`. Use `size` for an explicit side length in CSS pixels. The default follows `--blank-spacing-24`. Native image attributes such as `loading` and `decoding` can be passed through. Flag owns its source and dimensions.

## Anatomy

One native image displays a square SVG from the catalog. The image box clips the artwork to the rounded shape.

## Layout and geometry

The image sets equal `width` and `height` attributes and stays at its assigned size in flex layouts. Use Radius Full and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation).

## States and behavior

Codes are trimmed and matched case-insensitively. An unrecognized code resolves to the catalog's `xx` asset. The browser handles image loading. The flag is static, and a surrounding control owns any interaction.

The [Square Flags 1.5.3 SVG catalog](../../public/flags/) is served from `flags/` under the application's base URL. Update the source SVGs and license when updating the catalog, then run a full deploy.

## Token assignments

Flag defaults to Full. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

The shape uses `--blank-radius-full` and the shared corner smoothing token. The SVG supplies the artwork colors. The default footprint uses `--blank-spacing-24` on both axes.

## Accessibility

Supply `alt` with the intended meaning when the flag conveys information on its own. Use the default empty alt text when nearby text already names what the flag represents. The image has no keyboard stop of its own.

## Verification

Review the [Flag catalog story](../../src/components/Flag/Flag.stories.tsx) for countries and regions, languages, and other flags. When changing asset resolution, check a plain code, a prefixed code, a code with uppercase letters or surrounding whitespace, and an unknown code. For geometry changes, check the default and a custom size, the rounded crop, and alignment in a ListItem lead. Check meaningful and decorative alt text.

[React implementation](../../src/components/Flag/Flag.tsx) · [Asset lookup](../../src/components/Flag/flagAssets.ts) · [Styles](../../src/components/Flag/Flag.css) · [Catalog license](../../public/LICENSE.square-flags.md)
