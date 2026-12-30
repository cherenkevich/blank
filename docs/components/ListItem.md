# ListItem

## Purpose and when to use

Present a row with primary text, optional supporting information, and accessories. Use it for passive information, navigation, one row-wide action, or a row that activates a native choice control.

## When to choose an alternative

Use [Menu](Menu.md) for a list of commands opened from a trigger. Use [Field](Field.md) when a standalone form control needs a label, hint, or validation message.

## Public API and composition

```tsx
<ListItem primary="Billing" secondary="Payment methods" action={{ href: '/billing' }} />
<ListItem primary="Country" trail={<Flag code="cz" />} separator />
```

| Area | Use |
| --- | --- |
| Text | Pass `primary` and optional `secondary`. Secondary supports inline content such as links. Use `secondaryFirst` to swap their visual order or `end` for an end-aligned text column. Use `primaryPath` for slash-delimited names. |
| Text accessories | Use decorative `primaryIcon` or `secondaryIcon`, or pass `indicator` for a [Badge](Badge.md) marker after the primary text. |
| Body slots | Choose `topSlot` for an Accent label or Badge, or `bottomSlot` for supporting text, a Badge, or a [GhostButton](GhostButton.md). Use `bottomSlotIcon` with plain bottom text. |
| Row accessories | Use `lead`, `secondLead`, and `trail`. For example, place a [Counter](Counter.md) before an [Avatar](Avatar.md), or use a named [Select](Select.md) as an independent trailing choice. |
| Row action | Pass `action={{ href }}` for navigation, `action={{ onClick }}` for a native button, or `action={{ controlId }}` to activate an existing native input. Use `renderAction` to compose the supplied button with a Menu trigger and preserve its label and event handlers. |

### Lead and Trail

Both leading slots are optional. `lead` comes first, then `secondLead`, then the text. For a ranked list, put [Counter](Counter.md) M in `lead` and [Avatar](Avatar.md) XL in `secondLead`. The demo shows both filled and text Counter treatments.

| Slot | Compositions shown in the demo |
| --- | --- |
| Lead | Decorative [Icon](Icon.md), Avatar XL (including icon status), [FeaturedIcon](FeaturedIcon.md), [Flag](Flag.md) with `size={40}`, [Image](Image.md) S through XL, [Date](Date.md), [Payment](Payment.md), [Spinner](Spinner.md) M, [Checkbox](Checkbox.md), [Radio](Radio.md), and [Bookmark](Bookmark.md). A standalone danger Icon can remove the item. |
| Trail | Avatar XL, [Avatars](Avatars.md) L, Payment, Spinner M, and static Badge S. Controls include Checkbox, Radio, [Toggle](Toggle.md) M, Bookmark, Select, an info Icon action, an icon-only Button XS, a labeled Button XS, a pair of labeled Button XS actions, and GhostButton M. |

For a trailing GhostButton, turn off its chevron and use only the optional leading icon. For Payment, use empty alt text when the row already names the method. The demo pairs a row-wide action with passive accessories and avoids pairing a lead selection control with a separate trail action or placing a loading spinner at both ends.

### What can be pressed

| Intent | Composition | Hit area |
| --- | --- | --- |
| Open or navigate | `action={{ onClick }}` or `action={{ href }}`. Use the row chevron by default. | The whole row, including the text and passive accessories. |
| Select or switch a value through the row | Place Checkbox, Radio, or Toggle in the lead or trail. Pass its input ID as `action={{ controlId }}`. | Pressing the row or the control activates the same native input. The input is the keyboard stop. |
| Run an independent accessory action | Omit `action`. Use a named Icon for Help or Remove, a Button or Button pair, a GhostButton, a Bookmark, or a named Select. | Only the accessory's own hit area. Text and passive accessories do not activate it. |
| Run an independent action below the text | Put GhostButton M in `bottomSlot` with its chevron off. | The button owns its hit area. If the row also has an action, the rest of the row activates that action. |
| Display information | Omit `action` and use passive content. | The row has no activation. |

For a reorderable list in edit mode, omit the row action and navigation chevron. In [Reminders](../../src/examples/Reminders.stories.tsx), a Remove icon occupies the first lead, the existing icon moves to the second lead, and a named reorder handle occupies the trail. The end value is shown in browsing mode.

### Supporting content

Use at most one of `topSlot` and `bottomSlot`. The demo shows an Accent eyebrow, secondary-style text, and a compact Badge above the body. Below the body it shows plain Body S text with an optional supporting icon, a compact Badge, or a GhostButton. The end column can show a value such as a price. A primary icon can appear alongside a Badge marker after the primary text. Inline secondary links remain independently interactive when the row has its own action.

## Anatomy

The grid orders lead, second lead, text body, trail, and optional navigation chevron. The body has a main and optional end column. A row action uses a separate surface over the grid. The [Separator](Separator.md) is the last child and anchors to the bottom edge of the row.

## Layout and geometry

Use `compact` by default. Both `compact` and `default` center the row contents vertically. `default` uses regular secondary line height and more primary block padding. `regular` aligns the row contents to the top and uses regular line heights for both text lines. Rows grow as text wraps. Primary text has 1 px of block padding on each edge in compact and 2 px in default and regular.

Occupied leading slots add `--blank-spacing-12` before the next element. Use matching Image widths within a group to align the text column and separators across square and portrait thumbnails. Standalone rows use `--blank-spacing-24` inline padding. Inside an [Island](Island.md), rows automatically sit 16 px from the island edges when their container spans its content width. The first and last rows keep their own vertical padding and receive 4 px of additional padding from the Island at the adjacent edge.

Use `--blank-spacing-6` between primary text and its icon or marker. Secondary and plain bottom text use an icon sized by `--blank-spacing-16`, with a `--blank-spacing-4` gap. Top text needs no extra gap below it. A top Badge uses `--blank-spacing-2` below it. Bottom text and actions use `--blank-spacing-8` above them, and a bottom Badge uses `--blank-spacing-10`.

For a divider between ListItems, use `separator` so its inline start aligns with the start of the primary content column. The row grid accounts for the widths of both occupied lead slots and their gaps, including when the leads change in edit mode. Reserve named variants for compositions that explicitly need a different inset. Omit the separator on the last row.

## States and behavior

- Text selection is disabled throughout ListItem, including passive rows with an independent accessory action. Revisit this behavior when a concrete use case requires selecting or copying row text.
- Link and button rows show a chevron by default. Use `hasChevron` to control its visibility. A selection row activates its associated native input.
- Row-wide press feedback uses `--blank-opacity-80` and returns over 160 ms. Reduced motion makes the return immediate. Independent controls keep their own feedback.
- A primary path uses a muted prefix through the last slash and the primary foreground for the final segment. Its action name retains the full path.
- Row links and buttons use a pointer cursor on hover. Visible keyboard focus uses the active neutral fill. Forced colors use a system focus fill. Independent accessories keep their own focus treatment. Trailing Icon actions keep their resting background on hover.

## Token assignments

Use Body M with its regular line height for primary text in top-aligned rows. Use Body M Compact for primary text in vertically centered rows. Use Body S for secondary and plain bottom text, with secondary line height set by the layout. The primary path prefix uses Content Tertiary. Slot icons and the navigation chevron use Content Secondary. Primary text markers use Badge S for counts and compact labels. Use the shared `blank-text-accent` class for the eyebrow with Content Secondary.

## Accessibility

Give the primary text a meaningful name. Links and row buttons reference that text through `aria-labelledby`. For a selection row, supply a unique input ID and give the actual control an accessible name. Keep decorative artwork out of the accessible name and label independent actions by what they do. Place rows in a semantic list when that structure helps users navigate the content.

## Verification

Review the [List Item story](../../src/components/ListItem/ListItem.stories.tsx) in Light and Dark. Check passive, link, button, selection, and independent-action compositions. Compare the Account row-wide action, the independent Help and Details actions, the Currency selector, and the Counter + Avatar rows. Click the text and the control separately in selection and independent-action rows, then verify keyboard activation and accessible names. Compare hover and keyboard focus on link and button rows in both themes. In forced colors, check the row text against its focus fill. Tab to an independent accessory and check that only the accessory shows focus. Compare text wrapping in all densities and divider alignment with one or two leading slots. In [Reminders](../../src/examples/ReminderListDetail.tsx), activate a secondary tag link and verify that it leaves the checkbox unchanged. Include edge-to-edge rows inside Island and verify reduced-motion feedback when interaction changes.

[React implementation](../../src/components/ListItem/ListItem.tsx) · [Styles](../../src/components/ListItem/ListItem.css) · [Shared verification guide](../verification.md)
