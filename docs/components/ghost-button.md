# GhostButton

## Usage contract

Use GhostButton for a compact text action in a row or message. Use
[Button](button.md) when the action needs a full button surface.

```tsx
<GhostButton label="Dismiss" hasChevron={false} onClick={dismissMessage} />
```

- Pass a visible `label`. Size defaults to `m`. Use
  `hasChevron={false}` for a plain text action.
- GhostButton is a native button with keyboard activation. It defaults to
  `type="button"` and supports `disabled`.
- In a [ListItem](list-item.md) trail, use size M, turn off the chevron,
  and use only the optional leading icon.

[React API](../../src/components/GhostButton/GhostButton.tsx) ·
[Storybook examples](../../src/components/GhostButton/GhostButton.stories.tsx)

## Design and implementation

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=74-4516)

GhostButton is a compact text action with no outer padding. It uses
emphasized type and comes in XS, S, and M, with line heights of 16, 18,
and 20 px. M is the default.

Pass a `label` and optionally `leadingIcon` or `trailingIcon`. GhostButton
uses 12 px type with a 16 px icon in XS, 14 px with an 18 px icon in S,
and 16 px with a 20 px icon in M.
Use the shared Icon to inherit these dimensions. Each slot has a
6 px gap from the label. The separate navigation chevron is visible by
default. Set `hasChevron={false}` for plain text or to show only the
icons you supply.

Hover and press use the active action color. The native button defaults
to `type="button"` and supports `disabled` and keyboard activation.
On pointer press, the label and icons scale to 97% in 100 ms and return
in 160 ms. The hit area stays steady. Reduced motion keeps the color feedback.

Pass GhostButton with `size="m"` as a ListItem `trail` for an independent row action.
Set `hasChevron={false}` and use only the optional `leadingIcon` slot there.
