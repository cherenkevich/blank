# Toggle

## Usage contract

Use Toggle for an on/off setting such as notifications. Use
[Checkbox](checkbox.md) for an independent selection in a form or list.

```tsx
<Toggle label="Email notifications" defaultChecked />
```

- Provide a visible `label` or an accessible name. Keep that name stable
  across both states.
- Use `defaultChecked` for local state or `checked` with `onChange` for
  a caller-owned setting. The caller handles any persistence.
- Toggle uses a native checkbox with switch semantics and supports pointer
  and keyboard activation. Size defaults to M.

[React API](../../src/components/Toggle/Toggle.tsx) ·
[Storybook examples](../../src/components/Toggle/Toggle.stories.tsx)

## Design and implementation

Toggle is Blank's binary setting control. The
[Figma component](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=60%3A1478)
and the [Storybook examples](https://blank.cherenkevich.com/storybook/?path=/story/blank-components-toggle--variants)
show the two sizes and on, off, and disabled states. The off track uses
Background Neutral Secondary and mixes in 8% Static Background Black on hover
and press. A disabled Toggle
uses Background Neutral Tertiary at full track opacity and renders the thumb
at 80% opacity in both positions.

| Size | Track | Thumb |
| --- | --- | --- |
| S | 48 × 24 px | 30 × 20 px |
| M | 64 × 28 px | 38 × 24 px |

The [CSS](../../src/components/Toggle/Toggle.css) moves the thumb between the
track ends in 160 ms with an ease-out curve. Rapid changes can reverse the
transition from its current position. On press, the thumb scales to 95% in 100 ms and returns in 160 ms. The
track transitions its color over 160 ms. Reduced motion skips the thumb
scale and moves it to the new position instantly. Keyboard focus has its own visible outline.

Mobile taps suppress the native gray flash. Selection is disabled on the track
and thumb. The label remains selectable and copyable.

JavaScript tracks horizontal drags so the thumb can follow the pointer.
At either end, the outside edge stays at the track inset and the thumb
compresses horizontally by up to 16%, using the same curve as Segments.
The track previews the state as the thumb crosses the midpoint. Release
commits the native input state before the thumb settles, so it expands
from the same edge. The track initially permits page scrolling with
`touch-action: pan-y pinch-zoom`. The shared direction helper claims the drag
after 4 px of dominant horizontal movement and only then prevents touch scroll.
Once claimed, X continues to control the thumb despite vertical drift. A
vertical-first swipe scrolls normally, and pinch zoom remains available.
A canceled drag restores the current state. A disabled Toggle
ignores swipes. Disabling it during a swipe cancels the gesture.

Run `scripts/check-drag-controls.mjs` with `CHROMIUM_BIN` and a Storybook base
URL to verify off-surface touch drags, native clicks, and surrounding page scroll.
Repeat gestures on physical iPhone Safari.
