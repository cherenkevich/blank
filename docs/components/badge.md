# Badge

## Usage contract

Use Badge to annotate an item or control with a category, status, or
count. Use [Counter](counter.md) for a standalone numeral such as a row
number, or [Button](button.md) for a main action.

```tsx
<Badge label="Beta" />
<Badge kind="count" value={3} label="3 unread updates" />
<Badge kind="dot" label="New activity" />
```

- Use `label` for a full text badge, `kind="compact-label"` for a compact marker,
  `kind="count"` for a count, or `kind="dot"` for a status signal.
- Give meaningful dots a `label`. Use it to add context to counts too.
  For icon-only label badges, supply `accessibleLabel`.
- Use `dismiss` for removal or `onClick` for another badge action.
  Use the host component’s indicator prop when embedding a marker in a
  Button or ListItem.

[React API](../../src/components/Badge/Badge.tsx) ·
[Storybook examples](../../src/components/Badge/Badge.stories.tsx)

## Design and implementation

Badge uses the [Chip in Figma](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=232%3A1013)
as its reference. It supports XXS (16 px), XS (20 px), S (24 px), M (28 px), L (32 px), and XL (36 px),
with Default, Filled, Inverted, Always Inverted, and Colored palettes. Default
uses a transparent surface and an outer 1 px separator outline in both themes.
`tone="light"` is an alias for Default. Set `tone="filled"` for the gray
surface. Always
Inverted has an outer 0.5 px white outline at 30% opacity in Light and
12.5% in Dark, where it matches the separator over the page background.

Set `tone="colored"` and pass a `color` from the shared Avatar palette (Red, Green, Blue, Orange, or Yellow).
Colored badges use shade 500 with white content in both themes. XXS uses
shade 600, or 700 for yellow, to keep the white icon legible. The
Storybook example picks a different color for each size on mount and
shares it between each full and compact pair.

XL uses Body L Emphasis at 18/24 px, 14 px side padding, Avatar L (24 px),
20 px icons, and the M marker.

A label-only Badge XS has 6 px of horizontal padding on each side,
matching compact text and count Badges in S.

XXS is a static icon badge. Pass `size="xxs"`, an `icon` element and an
`accessibleLabel`. The icon is 10 px. The accessible label is read by
assistive technology. The badge accepts a single icon as its content.

The text layout accepts an Avatar, leading and trailing icons, a `marker`,
and an optional dismiss button. An icon-only Badge takes an accessible label
and becomes a button when given an `onClick` handler. The surrounding feature
owns removal and other actions. Pass the shared Icon to the center,
leading, or trailing slot. Icons are 12 px in XS and 16 px in S, M, and L.
A dismissible Badge uses the catalog's filled `circle-x` at 30% opacity.
The dismiss icon is 18 px in L. In S, the dismiss slot ends 5 px from
the inline-end edge.
The cross follows the trailing icon when both are present. A badge with
only a leading asset and a cross keeps its height and expands to fit both.
The entire badge is the remove target.

Avatar is 20 px in L, 16 px in M and S, and 12 px in XS. L uses
Avatar M for more presence. Badge L uses a marker in M. Badge M and S use S,
and XS uses XS. Inside a Badge S, a count measures 16 px high with 4 px
of inline padding per side.
When Avatar leads or a marker ends the row, its outer inset equals half the
difference between Badge height and that element's height. The gap from Avatar to the label is 7, 7, 6, and 5 px from L through XS.
The gap from the label to the marker is 7, 8, 7, and 6 px. A trailing
marker gets 1 px of extra outer inset in M and S. In L, the extra inset
applies to text markers.

Use the leading asset from the text badge in its compact form.
Pass the same `avatar` or pass the leading Icon as `icon`. The Badge
Badge story pairs the forms for badges with a leading asset.

Pass `onClick` to make a text or icon-only Badge a native button. Pressing
the main action scales the badge to 97% in 100 ms and returns it to full
size in 160 ms with the same ease-out as Button. Reduced motion skips
the scale. Use `dismiss` to make the entire badge one remove button, or
`onClick` for a different action.

When a Badge is the visible label for a native radio or checkbox, place
it directly inside the input's wrapping label. The badge scales on press
while the label remains the activation area.


## Counts, compact labels, and dots

These variants use the [Indicator in Figma](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=61%3A1637)
as their visual reference. Use `kind="count"` with a number or a formatted
value such as `99+`, `kind="compact-label"` with short text such as `New`,
or `kind="dot"` for a status signal. All three use the Attention, Action
Primary, Neutral Primary, and Positive tones.

Marker sizes differ from those of the full label badge. M is 20 px, S
is 18 px for text and 16 px for a dot, XS Large is 12 px, and XS is 6 px.
At XS and XS Large, text reduces to a solid dot and stays available to
assistive technology. At S and M, a dot has a contrasting center. Use a decorative XS Large dot
with a custom background via `style` to preview a color named in nearby text. An
Always Inverted label renders its nested dot in static white.

Pass `marker={{ kind: 'count', value: 3 }}` or
`marker={{ kind: 'dot', size: 'xs', label: 'New activity' }}` to render a
static marker inside a label badge. A dot can explicitly choose either
compact size. Pass `hasBorder` for a 1 px separating ring and set
`--blank-badge-marker-backing` on the parent to match the surface. Add a
`label` when the dot conveys information or when a count needs context.

[Storybook demo](https://blank.cherenkevich.com/storybook/?path=/story/blank-components-badge--variants)
