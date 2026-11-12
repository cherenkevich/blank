# Input

[Input in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=257-5753)

The native input or select spans the entire surface and owns its background
and focus border. Affixes, icons, and tags overlay it as siblings. Their
measured widths reserve space for the text. Supply an accessible name with a label or
`aria-label`. Use the native `disabled` attribute and set `invalid` when the
value has an error. CSS applies the field’s focus appearance when the main control receives
browser focus. Clicking a static affix, decorative icon, or empty part
of the field focuses that control. Affix selectors and buttons remain in the Tab order.
The main control alone displays a focus indicator. Pointer press briefly changes the surface
opacity, with 100 ms on press and 160 ms on release. Keyboard focus is
immediate.

| Size | Height |
| --- | --- |
| L | 56 px |
| M | 48 px |
| S | 40 px |

All sizes use at least 16 px text in the editable field and its selectors.
The web component omits Figma’s XS size, which uses 14 px text.

Use `as="select"` with native options for a single-choice field. A text
field can also have separate native selectors in `prefixSelect` and
`suffixSelect`. Give each selector its own accessible name. Use `prefix`
and `suffix` for static affixes in the secondary content color. If both are supplied on one side, the
selector takes precedence. On pointer press, the selected value and its
chevron briefly dim to 80% without moving. The browser renders the menu.

Use `leadingIcon` and `trailingIcon` for icons or icon actions, `help`
for a help action, and `loading` for a spinner. Pass `clearAction` with
an accessible label to show Clear whenever the native text field has a
value, including initial values and autofill. For controlled fields,
provide an `onClear` callback that resets the value. Uncontrolled fields
clear directly and emit an input event. A pointer press on Clear preserves
focus in the field if it was already there. Clear is also reachable by Tab.
The `tags` slot accepts rendered tags alongside
the text control. The caller manages tag entry, removal, and validation.
Disabling the field also disables the native controls inside these slots.

The demo clears the error after the first edit. Its tag example adds a
nonempty tag on Enter and uses the dismissible Badge in size S with
the inverted tone.
