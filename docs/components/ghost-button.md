# Ghost Button

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=74-4516)

Ghost Button is a compact text action with no outer padding. It uses
emphasized type and comes in XS, S, and M, with line heights of 16, 18,
and 20 px. M is the default.

Pass a `label` and optionally `leadingIcon` or `trailingIcon`. Ghost Button
shares Button's icon sizes. XS uses 12 px type with a 16 px icon,
S uses 14 px with an 18 px icon, and M uses 16 px with a 20 px icon.
Use the shared Icon to inherit these dimensions. Each slot has a
6 px gap from the label. The separate navigation chevron is visible by
default. Set `hasChevron={false}` for plain text or to show only the
icons you supply.

Hover and press use the active action color. The native button defaults
to `type="button"` and supports `disabled` and keyboard activation.
On pointer press, the label and icons scale to 97% in 100 ms and return
in 160 ms. The hit area stays steady. Reduced motion keeps the color feedback.

Pass Ghost Button with `size="m"` as a List Item `trail` for an independent row action.
Its navigation chevron shares the row action chevron's size and optical alignment.
