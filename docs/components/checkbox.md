# Checkbox

## Usage contract

Use Checkbox for an independent choice or for each item in a multi-select
group. Use [Radio](radio.md) for mutually exclusive choices and
[Toggle](toggle.md) for an on/off setting.

```tsx
<Checkbox name="topics" value="design" label="Design" defaultChecked />
```

- Supply a visible label or an accessible name. Group related options with
  a native fieldset and legend.
- Use `defaultChecked` for local state or `checked` with `onChange` when
  the caller owns selection. Derive `indeterminate` from child selections
  for a partially selected group. Checkbox applies the native mixed state.
  The caller owns the group update.
- Set `invalid` and associate a visible error with `aria-describedby`
  when validating a standalone control.

[React API](../../src/components/Checkbox/Checkbox.tsx) ·
[Storybook examples](../../src/components/Checkbox/Checkbox.stories.tsx)

## Design and implementation

In Storybook, activating the Mixed example selects it. Subsequent
activations toggle between checked and unchecked.

The visible square is 20 px inside a 24 px control area. Its corners use
Radius/XS (6 px) and the shared superellipse curve. The unchecked outline
uses a 1.75 px inset stroke and the tertiary content color. The checked and
mixed states use the catalog's
`checkmark-2-small` and `minus-small` icons, positioned inside the square
so switching state keeps the row aligned.

The marks fade in and out over 100 ms as the native state changes. The
square's fill updates immediately. Reduced motion switches the marks
immediately.

Pass `invalid` when validation identifies an error. The native input receives
`aria-invalid`, which also drives the visual state. Pass `aria-describedby`
to connect the control to a visible error message. The label, empty outline,
selected fill, and keyboard focus use danger tokens. Disabled controls keep
their neutral appearance.
The empty indicator has a transparent background.
