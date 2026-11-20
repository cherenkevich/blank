# Counter

## Usage contract

Use Counter for a standalone numeral, such as a numbered ListItem.
Use [Badge](badge.md) for a count that annotates another item or control.

```tsx
<Counter value={3} />
```

- Pass a numeric `value`. The default size is `m` and the default
  variant is `filled`. Use `variant="text"` for an unfilled numeral
  that can grow to fit longer numbers.
- Counter renders the numeral as static text. Give it any needed context
  in the surrounding content.

[React API](../../src/components/Counter/Counter.tsx) ·
[Storybook examples](../../src/components/Counter/Counter.stories.tsx)

## Design and implementation

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=218-5059)

M is 24 × 24 px and uses Body XS Emphasis. L is 40 × 40 px and uses Body S Emphasis.

- Filled (`variant="filled"`) is the default. It uses fixed dimensions, the
  neutral primary background, inverted primary text, and Radius/Full with
  the same corner smoothing as IconButton.
- Text (`variant="text"`) shows centered Content Tertiary numerals without
  a background. It keeps the height and minimum width of the selected size
  and grows horizontally to fit longer numbers. Its inline margins are
  −8 px at the start and −4 px at the end.
