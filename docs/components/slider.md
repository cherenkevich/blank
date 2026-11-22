# Slider

## Usage contract

Use Slider when the user should be able to adjust a number across a
bounded range by dragging or using the keyboard. Use [Input](input.md)
for a number entered directly as text.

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

- Choose `min`, `max`, and `step` for the task. Use `defaultValue` to
  set the initial value or `value` with `onValueChange` for controlled
  state. Use `onValueCommit` to react to a completed adjustment.
- Supply a visible `label` and use `formatValue` for units. The native
  range input owns keyboard adjustment and form submission. Compose with
  [Field](field.md) for an associated external label, hint, or error.
- Arrow keys adjust by one step. Home and End select the bounds.
  With precise editing enabled, Enter or F2 opens the editor.
  Use the [verification script](#verification) when changing interaction.

[React API](../../src/components/Slider/Slider.tsx) ·
[Storybook examples](../../src/components/Slider/Slider.stories.tsx)

## Design and implementation

Slider adapts the full-surface interaction in the supplied Interface Craft lesson
to Blank. It uses 32/40/48/56 px XS/S/M/L heights, 16 px text insets, Radius S/M/L,
corner smoothing, and existing semantic colors. Labels and displayed values use
Body S Regular in XS and Body M Regular in S through L. The precise editor
keeps its 16 px minimum font size. Numeric values
use Inter with tabular digits; no new design tokens, fonts, or palettes are added.
The neutral fill uses Background Neutral Secondary Dark in both themes.
Dark mixes in 15% Static Background White using existing opacity tokens
to retain readable text. Invalid ticks and the handle use Content Danger Secondary.
At rest the fill uses 40% opacity and text stays at 80%. Press, drag, precise
editing, and keyboard focus restore the fill's full intensity. Text and track do not change opacity on press. Ticks appear on pointer down
at the same opacity as on hover, before the value changes. The fill returns to rest over
160 ms (100 ms on press).
Invalid sliders mix Content Danger Primary at 20% and keep that fill at full
opacity even at rest, clearly separating it from the unfilled error background.
On coarse pointers, the shared touch-target class extends XS and S to a
48 px hit area. Themes shows a regular and an invalid Slider side by side
in its component preview.

The entire surface is a drag target. A pointer click snaps to the nearest round
mark or selectable endpoint. With no valid marks or with
`snapOnClick={false}`, a click uses the nearest valid step. A horizontal movement of 4 px starts precise dragging with
no easing. The hidden native `input type="range"` owns focus, min/max/step,
keyboard behavior, accessible value text, and the submitted form value. Custom
pointer handling is limited to the lesson's full-width mapping, click-versus-drag
distinction, and resistance beyond the bounds. This intentionally supplements
native range pointer behavior, which cannot provide those interactions alone.

Pass native `name`, `id`, `form`, ARIA, and `disabled` properties as needed. `invalid` or
`aria-invalid` selects danger colors. Native range controls do not support
`required` validation. Controlled `value` and `onValueChange` are supported;
otherwise `defaultValue` initializes the midpoint if omitted. `onValueChange`
runs when the logical value changes, and `onValueCommit` marks a completed
pointer, keyboard, or precise-entry adjustment. Uncontrolled forms reset to the
initial value without emitting a change callback.

Pointer interaction retains native focus without a visible ring; a keyboard
event or keyboard re-entry restores the visible focus indicator. Enter or
F2 on the range opens the precise editor immediately. The separate value button
is also keyboard reachable. Tapping or clicking the number behaves like a
track click and never opens an editor, including after a delay. A drag never
opens editing. Enter or blur commits a finite number, clamps it to the valid
range, and rounds it to the step. Escape restores the previous value. Empty or
non-numeric drafts leave the value unchanged. Decimal commas are accepted.

The fill and clamped, inset handle use direct DOM writes during pointer tracking,
not React state updates per move. Each update reads the track and text geometry
before changing the fill, handle, and tick visibility. Clicks animate the fill with a unit-mass spring
(stiffness 100, critical damping 20) at 2× playback speed, removing overshoot;
a new gesture cancels it. Keyboard and
precise-entry changes are immediate. The handle appears on hover, drag, or
keyboard focus. The subtle ticks appear on hover, press, or keyboard focus; ticks beneath text are hidden, and the handle
fades/scales when it crosses text. Marks align to absolute multiples of a 1, 2, or 5 × power-of-ten
interval. Prefer a power of ten when it gives roughly four to ten sections.
Only interior values allowed by the configured step are marked. For example,
30–70 marks 40, 50, and 60, and 100–150 marks 110, 120, 130, and 140.
`ticks={false}` hides the marks. An 8 px dead zone beyond either bound precedes diminishing resistance,
using the shared drag-compression curve. Only the surface stretches, by up to
4%, anchored to the opposite edge: left stays fixed when pulling right, and
right stays fixed when pulling left. Text and the hit area remain fixed. The
surface settles over 160 ms on release. Value mapping uses bounds captured
before dragging, so visual movement never extends the numeric range. Reduced motion keeps
direct tracking but skips springs, stretching, and spatial transitions. Hover
is gated by pointer capability. `touch-action: pan-y pinch-zoom` permits a
vertical swipe to scroll even when it starts on the surface. The shared
horizontal-drag helper claims a dominant horizontal movement after 4 px and
then prevents touch scrolling locally until release, including vertical drift
outside the slider. A vertical-first gesture never changes the value. Pinch
zoom remains available. OS cancellation restores the gesture's initial value.


## Verification

With Storybook running and a local Chromium executable:

```sh
CHROMIUM_BIN=/path/to/chromium node scripts/check-slider.mjs http://localhost:6006/
```

Pass the production Storybook base URL to check a release. The check exercises
native arrows/Home/End, Enter/Escape editing, clamping, round marks and click snapping, precise
mouse/touch dragging, resistance and cancellation, form submission/reset,
disabled state, all four surface heights, 320/375/1280 px layouts, and reduced
motion. It captures both themes under `.tmp/blank-slider-{light,dark}.png`
for visual review. Physical
iPhone Safari gestures, screen-reader adjustment, and software keyboard still
require hardware verification; desktop touch emulation is not a substitute.
