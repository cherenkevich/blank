# Slider

## Purpose and when to use

Adjust one numeric value within a bounded range. Use Slider when dragging or stepping through the range is useful and the current value should remain visible.

## When to choose an alternative

Use [Input](Input.md) when the main task is direct numeric entry, and [Select](Select.md) when the allowed values are named options. Use static text for a read-only measurement.

## Public API and composition

```tsx
<Slider
  label="Volume"
  name="volume"
  min={0}
  max={100}
  step={1}
  defaultValue={50}
  formatValue={value => `${value}%`}
/>
```

Set `min`, `max`, and `step` for the task. They default to 0, 100, and 1. Supply `defaultValue` for the initial value or `value` with `onValueChange` for controlled state. An unspecified initial value starts at the midpoint, rounded to a valid step. Use `onValueCommit` for a completed adjustment.

Use `formatValue` for units in both the visible value and its accessible value text. Pass native attributes such as `id`, `name`, `form`, and `disabled`. Compose with [Field](Field.md) for an external label, hint, or error. Use `invalid` or `aria-invalid` for validation styling. Native range inputs do not support `required` validation.

Use `editable={false}` to disable the precise editor, `snapOnClick={false}` to click by step, and `ticks={false}` to hide marks.

## Anatomy

The full surface is the track. It contains the fill, optional marks, and a persistent square handle, with the label and formatted value above them. The visually hidden native range owns keyboard adjustment and the submitted value. The value button can open a precise text editor through keyboard activation.

## Layout and geometry

| Size | Surface height | Text metrics |
| --- | --- | --- |
| XS | `--blank-spacing-32` | Body S |
| S | `--blank-spacing-40` | Body M |
| M (default) | `--blank-spacing-48` | Body M |
| L | `--blank-spacing-56` | Body M |

The square drag target matches the surface height and travels the track width minus that height. Like Segments, the visible square is inset by `--blank-spacing-2` on all sides. This leaves 2 px at the leading edge at minimum and the trailing edge at maximum. The fill extends to the end of the drag target, leaving 2 px of fill beyond the visible handle at every value, including minimum. Marks align with the center of the handle across its travel, and clicking a mark selects its value. Dragging preserves the grab point. Tapping the handle leaves the value unchanged.

The content uses `--blank-spacing-16` inline insets and tabular digits. On coarse pointers, XS and S expand the touch target using `--blank-spacing-48`. The editor keeps a 16 px minimum font size.

## States and behavior

- Clicking outside the handle on the track, including the number, adjusts the value. Clicks snap to the nearest available round mark or selectable endpoint. Without valid marks or with click snapping off, use the nearest valid step. Marks use round intervals and only include interior values allowed by the step. Clicking the number leaves the editor closed.
- A dominant horizontal movement of 4 px claims the drag. Tracking follows the pointer without easing. Vertical-first scrolling and pinch zoom remain available. Once claimed, the drag continues through vertical drift. Pointer cancellation restores the initial value.
- Beyond either bound, an 8 px dead zone precedes resistance. The surface stretches by up to 4% around the opposite edge while the text and hit area stay fixed. The range stays bounded. Reduced motion preserves tracking and skips springs, stretching, and spatial transitions.
- Arrow keys adjust by step and Home and End select the bounds. Enter or F2 opens precise editing when enabled. Enter or blur commits a finite value clamped and rounded to step. Escape cancels. Empty or nonnumeric drafts leave the value unchanged. Decimal commas are accepted.
- Press strengthens the fill. Visible range focus tints the full surface and reveals marks where applicable. Visible focus underlines the value button. Hover uses the horizontal resize cursor and reveals step marks where applicable. The surface and value keep their resting appearance. The precise editor has its own underline, including in forced colors. Keyboard and precise-entry changes update immediately. Uncontrolled form reset restores the initial value without emitting a change callback.

## Token assignments

Slider defaults to Auto. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

The neutral fill uses Bg Neutral Secondary. In Dark it mixes in 15% Static Bg White. The neutral fill uses 30% opacity at rest and 60% during press, drag, and editing in Light. In Dark it uses 20% at rest and 22.5% during interaction. Text uses `--blank-opacity-80`. Visible range focus tints the full surface with Bg Neutral Primary at 10% in Light and 5% in Dark. In forced colors, the surface tint mixes Canvas with Highlight. Invalid uses a Bg Danger Primary fill mixed with transparency through `--blank-opacity-20` at a constant `--blank-opacity-70` layer opacity, with Danger Secondary marks. The handle uses the track radius minus the inset, clamped to zero, and uses Bg Neutral Focus and Elevation S like Segments. When invalid in Dark, the handle uses Content Danger Primary at 20% alpha so the fill shows through. The surface uses size-specific radii and shared corner smoothing.

## Accessibility

Give the range a meaningful `label` or explicit accessible name and provide units through `formatValue`. Associate external instructions or validation with the range. Verify keyboard access to the precise editor and visible focus on both keyboard stops when editing is enabled. Pointer adjustment preserves native focus.

## Verification

Review the [Slider story](../../src/components/Slider/Slider.stories.tsx) in Light and Dark. Compare the range surface, value button underline, and precise editor with the pointer outside the control. Include invalid and forced-colors states.

With Storybook running, use Node 24 and a local Chromium or Chrome executable.

```sh
CHROMIUM_BIN=/path/to/chromium node scripts/check-slider.mjs http://localhost:6006/
```

Pass the production Storybook base URL to check a release. The check exercises
native arrows/Home/End, Enter/Escape editing, clamping, round marks and click snapping, precise
mouse/touch dragging, resistance and cancellation, form submission/reset,
disabled state, all four surface heights, 320/375/1280 px layouts, and reduced
motion. It captures both themes under `.tmp/blank-slider-{light,dark}.png`
for visual review. On a physical iPhone in Safari, check touch gestures, screen-reader adjustment, and the software keyboard. Report the hardware result separately.

[React implementation](../../src/components/Slider/Slider.tsx) · [Styles](../../src/components/Slider/Slider.css) · [Shared verification guide](../verification.md)
