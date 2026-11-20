# Date

## Usage contract

Use Date for a compact calendar-day tile, including in a
[ListItem](list-item.md) lead. Use surrounding text when readers also need
the year, time, or other scheduling details.

```tsx
<Date month="Nov" day={20} />
```

- Pass the localized abbreviated month and the numeric day of the month.
  The caller derives both values from the date being displayed.

[React API](../../src/components/Date/Date.tsx) ·
[Storybook examples](../../src/components/Date/Date.stories.tsx)

## Design and implementation

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=209-4028)

Date displays an abbreviated month above the day of the month in a
40 × 40 px tile.

The month label and day number cannot be selected as text.
Date suppresses the browser's tap highlight on the tile.
Storybook also suppresses the tap highlight on preview containers that
render Date, including ListItem demos with a Date lead.
