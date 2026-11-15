# Radio

Radio selects one option in a group. Use the same `name` and a distinct
`value` for each option. Group related options in a fieldset with a legend.
The native radio input handles mutual exclusion and arrow-key navigation.

The visible indicator is 20 px inside a 24 px control area. In the selected
state, CSS fills the indicator and centers an 8 px dot using the dimensions
from the [Figma component](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=55%3A1095).
The outline and dot are circles. The dot sits out of flow so selection keeps
the row's alignment stable. Supply a visible label or an accessible name.

The unchecked outline uses a 1.75 px inset stroke and the tertiary content color.

Pass `invalid` when validation identifies an error. The native input receives
`aria-invalid`, which also drives the visual state. Pass `aria-describedby`
to connect the control to a visible error message. The label, empty outline,
selected fill, and keyboard focus use danger tokens. Disabled controls keep
their neutral appearance.
The empty indicator has a transparent background.
