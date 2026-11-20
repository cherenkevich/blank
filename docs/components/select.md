# Select

## Usage contract

Use Select for a compact single-choice menu, such as a ListItem trail or
an Input affix. Use [Input](input.md) with `as="select"` for a full-width
field, or [Radio](radio.md) when all choices should be visible together.

```tsx
<Select aria-label="Currency" defaultValue="eur">
  <option value="eur">EUR</option>
  <option value="czk">CZK</option>
</Select>
```

- Supply an associated label, `aria-label`, or `aria-labelledby`. Pass
  options as children. Use `defaultValue` for the initial selection or
  `value` with `onChange` when the caller owns selection.
- The browser opens its native single-choice menu. Size defaults to M.

[React API](../../src/components/Select/Select.tsx) ·
[Storybook examples](../../src/components/Select/Select.stories.tsx)

## Design and implementation

Use `leadingIcon` for a decorative image beside the selected value. It
shares the selector’s tap target and scales with the chevron.

Use `size="xs"`, `size="s"`, or `size="m"` (default). Each size
shares its typography with GhostButton. The chevron is 16 × 16 px in XS,
18 × 18 px in S, and 24 × 24 px in M. Use a 2 px gap before the chevron
and offset it 4 px toward the inline end for optical alignment.

The chevron matches the value color,
including Content Tertiary when disabled. Visible focus changes the color of the value and chevron. The trigger dims on press and scales to 97% on pointer press. The transition
takes 100 ms on press and 160 ms on release. Reduced motion skips the scale.
