# Date

## Purpose and when to use

Show a calendar day at a glance, for example at the start of an event row. Use Date when an abbreviated month and day provide enough context.

## When to choose an alternative

Use localized date text when users need a year, time, weekday, or a longer month name. Use a date input or picker when users need to choose or edit a date.

## Public API and composition

```tsx
<Date month="Nov" day={26} />
```

Pass a localized month abbreviation as `month` and the numeric day of the month as `day`. The caller derives both from the date and locale. Use the tile in a [ListItem](ListItem.md) lead or beside related text.

## Anatomy

A static tile contains two text elements, with the month above the day. Both are centered.

## Layout and geometry

The tile is a fixed, nonshrinking square sized by `--blank-spacing-40` on both axes. The month and day sit on separate lines and each stays on one line. The month uses a local `-3px` block-end margin to bring it closer to the day. Corners use Radius L and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation).

## States and behavior

Date renders the supplied month and day directly. The tile suppresses text selection and the browser tap highlight. A surrounding control owns any interaction.

## Token assignments

Date defaults to Auto. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

| Part | Assignment |
| --- | --- |
| Tile | `--blank-color-bg-neutral-tertiary` and 10 px in Auto. |
| Month | Body XS and `--blank-color-content-danger-primary`. |
| Day | Body M with the compact line-height token and `--blank-color-content-primary`. |

## Accessibility

The month and day are exposed as text in that order, with a separating space. Supply any additional date context in the surrounding content. The tile has no keyboard stop of its own.

## Verification

Review the [Date story](../../src/components/Date/Date.stories.tsx) in Light and Dark. Compare single- and double-digit days and representative localized month abbreviations for centering and fit. When changing geometry, also check the date lead in the [ListItem story](../../src/components/ListItem/ListItem.stories.tsx).

[React implementation](../../src/components/Date/Date.tsx) · [Styles](../../src/components/Date/Date.css) · [Shared verification guide](../verification.md)
