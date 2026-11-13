# Date

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=209-4028)

Date displays an abbreviated month above the day of the month in a
40 × 40 px tile. Pass a localized abbreviation in `month` and the
numeric day of the month in `day`.

The month label and day number cannot be selected as text.
Date suppresses the browser's tap highlight on the tile.
Storybook also suppresses the tap highlight on preview containers that
render Date, including List Item demos with a Date lead.

Pass Date into the List Item `lead` slot for rows with a date.
