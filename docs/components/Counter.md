# Counter

## Purpose and when to use

Display a standalone numeral, such as the position of an item in a numbered list.

## When to choose an alternative

Use a [Badge](Badge.md) count when a number annotates an item or control, such as the unread count alongside a label.

## Public API and composition

```tsx
<Counter value={3} />
<Counter value={128} variant="text" />
```

Pass a numeric `value`. The default `size` is `m` and the default `variant` is `filled`. Use `text` for an unfilled numeral that can grow with its content. Put the meaning of the number in the surrounding content.

## Anatomy

One static text element centers the numeral. The filled variant adds a rounded surface around it.

## Layout and geometry

| Size | Filled footprint and text minimum size | Text style |
| --- | --- | --- |
| M | `--blank-spacing-24` | Body XS Emphasis |
| L | `--blank-spacing-40` | Body S Emphasis |

Filled keeps a fixed square and clips overflow. Text keeps the same height and minimum inline size, grows to fit the numeral on one line, and uses negative inline margins of `--blank-spacing-8` at the start and `--blank-spacing-4` at the end.

## States and behavior

The numeral renders as static text and updates when `value` changes. Choose Text when the value may exceed the available space in the filled square.

## Token assignments

Counter defaults to Full. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

- Filled uses `--blank-color-bg-neutral-primary` and `--blank-color-content-inverted-primary`, with `--blank-radius-full` and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation).
- Text uses `--blank-color-content-tertiary`.
- Both variants use the typography tokens for their size's assigned text style.

## Accessibility

The numeral is exposed as text. Provide its context in the surrounding content so a user can tell what it represents.

## Verification

Review the [Counter story](../../src/components/Counter/Counter.stories.tsx) in Light and Dark for both sizes and variants. When changing geometry or typography, check a longer numeral in Text and confirm that Filled preserves its footprint. Check alignment with adjacent text when used in a row.

[React implementation](../../src/components/Counter/Counter.tsx) · [Styles](../../src/components/Counter/Counter.css) · [Shared verification guide](../verification.md)
