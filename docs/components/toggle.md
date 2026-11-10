# Toggle

Toggle is Blank's binary setting control. The
[Figma component](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=60%3A1478)
and the [Storybook examples](https://blank.cherenkevich.com/storybook/?path=/story/blank-components-toggle--states)
show the two sizes and on, off, and disabled states.

| Size | Track | Thumb |
| --- | --- | --- |
| S | 48 × 24 px | 30 × 20 px |
| M | 64 × 28 px | 38 × 24 px |

The [React component](../../src/components/Toggle/Toggle.tsx) uses a native
checkbox with switch semantics. Supply a visible `label` or an `aria-label` for
a switch without visible text. Use `defaultChecked` for local state
or `checked` with `onChange` when the parent owns the value.

The [CSS](../../src/components/Toggle/Toggle.css) moves the thumb between the
track ends in 160 ms with an ease-out curve. Rapid changes can reverse the
transition from its current position. Reduced motion makes the thumb switch
positions instantly. Keyboard focus has its own visible outline.

Mobile taps suppress the native gray flash. Selection is disabled on the track
and thumb. The label remains selectable and copyable.
