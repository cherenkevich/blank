# Slider

Slider adapts the full-surface interaction in the supplied Interface Craft lesson
to Blank. It uses Input's 40/48/56 px S/M/L heights, 16 px text insets, Radius M/L,
corner smoothing, Body M Regular, and existing semantic colors. Numeric values
use Inter with tabular digits; no new design tokens, fonts, or palettes are added.
The neutral fill uses the existing Neutral 200 token in Light. Dark keeps its
semantic background mixed with 15% base white, using existing opacity tokens,
to retain readable text. Invalid ticks and the handle use Content Danger Secondary.
At rest the fill uses 40% opacity and text stays at 80%. Press, drag, precise
editing, and keyboard focus restore the fill's full intensity. Text, track,
and marks do not change opacity on press. The fill returns to rest over
160 ms (100 ms on press).
Invalid sliders mix Content Danger Primary at 20% and keep that fill at full
opacity even at rest, clearly separating it from the unfilled error background.
On coarse pointers, the shared touch-target class extends S to a 48 px hit
area around its 40 px surface.

The entire surface is a drag target. A pointer click snaps to the nearest tenth
of the configured range, then to the valid step; `snapOnClick={false}` disables
the tenth snapping. A horizontal movement of 4 px starts precise dragging with
no easing. The hidden native `input type="range"` owns focus, min/max/step,
keyboard behavior, accessible value text, and the submitted form value. Custom
pointer handling is limited to the lesson's full-width mapping, click-versus-drag
distinction, and resistance beyond the bounds. This intentionally supplements
native range pointer behavior, which cannot provide those interactions alone.

Use `label` for the name within the surface, `formatValue` for displayed units,
and native `name`, `id`, `form`, ARIA, and `disabled` properties as needed.
Compose with Field for an external label, hint, or error. `invalid` or
`aria-invalid` selects danger colors. Native range controls do not support
`required` validation. Controlled `value` and `onValueChange` are supported;
otherwise `defaultValue` initializes the midpoint if omitted. `onValueChange`
runs when the logical value changes, and `onValueCommit` marks a completed
pointer, keyboard, or precise-entry adjustment. Uncontrolled forms reset to the
initial value without emitting a change callback.

Arrow keys adjust by the native step; Home and End select the bounds.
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
precise-entry changes are immediate. The handle and subtle decile ticks appear
on hover, drag, or keyboard focus; ticks beneath text are hidden, and the handle
fades/scales when it crosses text. Nine interior marks divide the track into ten
segments. An 8 px dead zone beyond either bound precedes diminishing resistance,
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
native arrows/Home/End, Enter/Escape editing, clamping, tenth snapping, precise
mouse/touch dragging, resistance and cancellation, form submission/reset,
disabled state, 320/375/1280 px layouts, and reduced motion. It captures both
themes under `/tmp/blank-slider-{light,dark}.png` for visual review. Physical
iPhone Safari gestures, screen-reader adjustment, and software keyboard still
require hardware verification; desktop touch emulation is not a substitute.
