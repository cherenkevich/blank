# Spinner

## Purpose and when to use

Indicate that work is in progress when the completion percentage is unknown.

## When to choose an alternative

Use the `loading` prop of [Button](Button.md) or [Input](Input.md) when the work belongs to that control. Use a determinate progress indicator when the task can report completion.

## Public API and composition

```tsx
<Spinner label="Loading invoices" />
```

Size defaults to `m` and tone to `neutral`. Choose one shape per project. Blank defaults to nine petals. Set `<SpinnerProvider variant="ring">` at the app root to use a ring for standalone spinners and loading indicators inside controls. In projects with multiple React roots, use the same provider setting in each.

## Anatomy

A nonshrinking wrapper contains a decorative SVG and, for a standalone status, visually hidden text. The ring is a rounded arc on a circular path. Petals are nine rounded spokes with an opacity sequence.

## Layout and geometry

| Size | Footprint on both axes |
| --- | --- |
| XXS | `--blank-spacing-12` |
| XS | `--blank-spacing-16` |
| S | `--blank-spacing-20` |
| M | `--blank-spacing-24` |
| L | `--blank-spacing-32` |
| XL | `--blank-spacing-40` |

Both shapes use the same 24-unit viewBox and the shared `--blank-interface-stroke`, matching the base stroke of [Icon](Icon.md). The stroke scales with the drawing.

## States and behavior

The ring completes one cycle every 800 ms. The petal highlight advances every 100 ms. Reduced motion keeps the selected drawing static. Forced colors use the system CanvasText stroke.

## Token assignments

| Tone | Assignment |
| --- | --- |
| `neutral` | Content Primary with `--blank-opacity-30` on the stroke. |
| `default` | Content Action Primary. |
| `inherit` | Parent foreground. Use for contrast on filled action buttons and Floating buttons. Secondary and Tertiary buttons use neutral. |

## Accessibility

Give a standalone spinner a localized, task-specific `label`. The wrapper exposes it as a status. Use `decorative` when adjacent loading text or the owning control already communicates the state. The SVG remains hidden from assistive technology.

## Verification

Review the [Spinner story](../../src/components/Spinner/Spinner.stories.tsx) for both shapes and all six sizes. Check Light, Dark, forced colors, and reduced motion. Verify that the provider switches both a standalone spinner and indicators inside Button or Input. Check that a labeled standalone spinner exposes its status and a decorative one is absent from the accessibility tree.

[React implementation](../../src/components/Spinner/Spinner.tsx) · [Size mapping](../../src/components/Spinner/sizes.ts) · [Styles](../../src/components/Spinner/Spinner.css) · [Shared verification guide](../verification.md)
