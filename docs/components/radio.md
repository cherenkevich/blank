# Radio

## Usage contract

Use Radio when the user chooses one option and can see the choices together.
Use [Checkbox](checkbox.md) for independent choices or [Select](select.md)
when the choices belong in a compact menu.

```tsx
<fieldset>
  <legend>Delivery</legend>
  <Radio name="delivery" value="standard" label="Standard" defaultChecked />
  <Radio name="delivery" value="express" label="Express" />
</fieldset>
```

- Give the group a legend and each option its own visible label or accessible
  name. Use a shared `name` and distinct `value` strings within the group.
- Native radio inputs handle mutual exclusion and arrow-key navigation.
  Associate visible validation messages using `aria-describedby`.

[React API](../../src/components/Radio/Radio.tsx) ·
[Storybook examples](../../src/components/Radio/Radio.stories.tsx)

## Design and implementation

The visible indicator is 20 px inside a 24 px control area. In the selected
state, CSS fills the indicator and centers an 8 px dot using the dimensions
from the [Figma component](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=55%3A1095).
The outline and dot are circles. The dot sits out of flow so selection keeps
the row's alignment stable.

The unchecked outline uses a 1.75 px inset stroke and the tertiary content color.

Pass `invalid` when validation identifies an error. The native input receives
`aria-invalid`, which also drives the visual state. Pass `aria-describedby`
to connect the control to a visible error message. The label, empty outline,
selected fill, and keyboard focus use danger tokens. Disabled controls keep
their neutral appearance.
The empty indicator has a transparent background.
