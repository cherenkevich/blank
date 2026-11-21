# ListItem

## Usage contract

Use ListItem for a row with primary text and optional supporting text
or accessories. A row can display information, navigate, run one action,
or activate a native form control.

```tsx
<ListItem primary="Billing" secondary="Payment methods" action={{ href: '/billing' }} />
```

- Pass `action={{ href }}` for navigation or `action={{ onClick }}` for
  a row-wide button. Both show a chevron by default. Use `hasChevron`
  to control the visual chevron.
- For a row that labels a [Checkbox](checkbox.md), [Radio](radio.md), or
  [Toggle](toggle.md), pass the input ID as `action={{ controlId }}`.
  The row activates that same native input.
- Keep lead and trail accessories passive when the row owns the action.
  Omit `action` when a trail control owns the interaction, and give that
  control an accessible name. Use `renderAction` to compose the native
  row button with a [Menu](menu.md) trigger.

[React API](../../src/components/ListItem/ListItem.tsx) ·
[Storybook examples](../../src/components/ListItem/ListItem.stories.tsx)

## Design and implementation

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=209-4712)

Pass primary text and optionally secondary text. Set `secondaryFirst` to
render secondary text above primary text. The optional `end` column takes
the same text fields and aligns to the inline end. Pass only
`end.secondary` for a value in Body S without a primary line. Pass `indicator` with
[Badge marker props](badge.md#counts-compact-labels-and-dots) to place it 6 px after the primary text
in either column. Counts and compact labels in this position use size S (18 px).
Pass a decorative `primaryIcon` to place it 6 px before the primary text.
The Icon size follows the primary line height in either layout.
Use `primaryPath` for slash-delimited names. The prefix through the last
slash uses Content Tertiary. The final segment uses Content Primary.
The row action keeps the full path as its accessible name.
Pass a decorative `secondaryIcon` to place it before secondary text in
either column. It measures 16 × 16 px and inherits the text color.

Choose at most one slot for the main text column. `topSlot` appears above the
primary and secondary text and accepts an Accent eyebrow as a string, a
[Badge](badge.md) such as New. The eyebrow
uses 1 px letter spacing.
`bottomSlot` appears below both text lines and accepts Body S text, a
Badge or a [GhostButton](ghost-button.md). Pass a decorative
`bottomSlotIcon` to place a 16 × 16 px icon before plain text in the text
color. For a bottom GhostButton,
use size M, set `hasChevron={false}`, and pass an optional `leadingIcon`.
The bottom button owns its hit area, including when a row action is present.
Use a full Badge in L (32 px) with the default tone or a marker in M (20 px) with
`tone="neutral-primary"` in either slot.
Leave 0 px below top slot text, including an eyebrow, and 2 px below a
top Badge. Leave 8 px above bottom slot text or a GhostButton
and 10 px above a bottom Badge.

The [Figma Body component](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=218-5302)
defines Default and Compact text densities. Both use 16/20 px primary text
and 14 px secondary text. `layout="default"` uses 2 px of block padding around
primary text and a 20 px secondary line height. `layout="compact"` uses 1 px
and 18 px respectively. Row padding, alignment, and accessory sizes stay the
same. The prop continues to default to `"compact"`. Use `layout="regular"` for
top alignment and regular line heights. Rows can grow when the text wraps.
The row action uses a 24 px navigation chevron in the tertiary content
color, with a 5 px optical offset toward the inline end. When the row has
a trail, place the chevron slot directly after it. Set
`edgeToEdge` to remove the default 24 px side padding and optical offset.

Pass existing components to `lead`, `secondLead`, and `trail`. Both leading
slots are optional and appear in that order before the text. Each occupied
slot adds a 12 px gap before the next element. For a standalone gray action
such as Help, pass [Icon](icon.md) with `onClick` and an accessible name.
Omit the row's `action` prop. The icon uses the tertiary content color and
owns a 24 × 24 px hit area with no additional padding.
For a remove lead, pass `<Icon name="minus-small" variant="stroke" tone="danger" />`
with `onClick` and an `aria-label` that names the item to remove. Omit the row
action when removal is the row's sole action.
Use the 40 px Avatar (`xl`)
in both Lead and Trail. Use 24 px [Avatars](avatars.md) in Trail for a group of people.
For an XL Avatar with an icon status in Lead, use the
[Avatar status API](avatar.md).
Use the 24 px Spinner (`m`) in either slot.
Use the large Toggle (`m`) by default in ListItem.
Use a 40 × 40 px [Flag](flag.md) in Lead when the row identifies a country.
Use [Image](image.md) in Lead for thumbnails and posters.
Use [Payment](payment.md) in Lead or Trail for a 36 × 24 px payment logo.
Use empty alt text when the row names the method.
For mixed square and portrait thumbnails, use the same size throughout the
group, M (40 px) or L (72 px). Pass `ratio={3 / 4}` or `ratio={2 / 3}`
for a taller thumbnail.
The text and body-aligned separators share the same start across these rows.
Use [FeaturedIcon](featured-icon.md) in either leading slot for a category or place.
Use size M [Counter](counter.md) in `lead` for numbered rows. Use
`secondLead` for a companion element such as Avatar.
Use [Date](date.md) in Lead for an abbreviated month and day number.
Use [Bookmark](bookmark.md) in Lead or Trail for an independent save action.
Use [GhostButton](ghost-button.md) size M in Trail for an independent text
action. Set `hasChevron={false}` and use only the optional `leadingIcon` slot.

Use [Select](select.md) in Trail for a choice of value. Give the select an
accessible name and omit the row action so the select owns the hit area.

Add `separator` to draw a Separator below the row. Its start follows the
text column, after the occupied leading slots and their gaps. Pass a
[Separator variant](separator.md) to set fixed insets. Omit `separator` on
the last row.

Text selection is disabled in both columns, including on passive rows.
On interactive rows, the row action surface covers the text.
Pressing the row action surface immediately reduces opacity to 80%.
Opacity returns over 160 ms on release or cancellation. With reduced
motion, opacity returns immediately. Independent controls keep their
own press feedback.

`renderAction` preserves the row label and pointer handlers when composing
the native row button with a trigger or menu item.
