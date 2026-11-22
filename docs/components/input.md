# Input

## Usage contract

Use Input for text entry or for a native select that needs Input’s
appearance and accessories. Use the default control for single-line entry,
`as="textarea"` for multiline entry, and `as="select"` for native options.
Use [Select](select.md) for a compact selector with GhostButton styling.
Compose it with [Field](field.md) for a visible label, hint, or validation
message.

```tsx
<Input aria-label="Project name" name="projectName" />
<Input as="textarea" aria-label="Project notes" name="notes" rows={3} />
```

- Supply an accessible name through an associated label or `aria-label`.
  Size defaults to `m`. Use native `disabled` to disable the control.
- Set `invalid` for standalone validation state. When composing with Field,
  forward its attributes so the control shares the Field’s invalid state
  and message association.
- Static affixes and decorative icons forward pointer clicks to the main
  control. Interactive accessories retain their own keyboard stops.
  Use the [regression checks](#regression-check) when editing these behaviors.

[React API](../../src/components/Input/Input.tsx) ·
[Storybook examples](../../src/components/Input/Input.stories.tsx)

## Design and implementation

[Input in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=257-5753)

The native input, textarea, or select spans the entire surface and owns its background
and focus border. Affixes, icons, and tags overlay it as siblings. Their
measured widths reserve space for the text. CSS applies the field’s focus
appearance when the main control receives
browser focus. Invalid fields use the theme’s danger color for entered text,
50% opacity for placeholders and static affixes, and 30% opacity for
neutral icons, including Clear and the spinner. Clicking a static affix, decorative icon, or empty part
of the field focuses that control. Affix selectors and buttons remain in the Tab order.
The main control displays a focus indicator. Affix selectors change the value and chevron color
when the browser indicates visible focus. A pointer press on the field
briefly dims it, with 100 ms on press and 160 ms on release. The field keeps
its size. Nested buttons and affix selects keep their own feedback.
The background and border change together as soon as the main control gains
focus. On desktop, its focus background takes precedence over the press overlay
while the mouse button is still down.

Focused input, textarea, and select controls use Neutral Focus in both themes,
including when invalid. The error colors remain on the text, affixes, icons,
and focus border.

| Size | Height |
| --- | --- |
| L | 56 px |
| M | 48 px |
| S | 40 px |

All sizes use a 16 px leading inset for text, affixes, selectors, and tags.
A leading icon uses a 12 px inset to account for its internal spacing.

All Input sizes use at least 16 px text in the main control. Affix selectors
default to M and accept their own Select size.
The web component omits Figma’s XS size, which uses 14 px text.

Use `as="select"` with native options for a single-choice field. Its right
chevron uses Content Action Primary, with the field’s state color for invalid
and disabled controls. The chevron uses the same 4 px optical offset toward
the inline end as a suffix Select. A text field can also use
[Select](select.md) in `prefixSelect` and
`suffixSelect`. Give each selector its own accessible name. Use `prefix`
and `suffix` for static affixes in the secondary content color. The editable
text and placeholder start immediately after a static prefix. A static
suffix at the field edge gets an additional 4 px of inline padding. If both are supplied on one side, the
selector takes precedence. Affix selectors use Select’s press feedback and
open the browser’s native menu. Their tap targets extend into the surrounding
field padding, and adjacent controls keep their own hit areas. A prefix select among tags stays on its own row.

Use `leadingIcon` and `trailingIcon` for icons or icon actions, `help`
for a help action, and `loading` for a spinner. Editable text fields
include Clear by default whenever the native field has a value, including
initial values and autofill. Pass `clearAction={false}` to opt out, or
supply a label and optional callback to customize the action. By default
Clear empties the native value and emits an input event. The action fades
over 100 ms. Clear sits inward of the trailing accessories and reserves
text space only while the field contains a value. Tag fields retain that
space on the entry row to keep the tags from reflowing during typing. A pointer press on Clear preserves
focus in the field if it was already there. Clear is also reachable by Tab and extends its 24 px button to a 44 px
tap target. Adjacent controls retain priority where their targets meet.
The `tags` slot flows its items and the text entry in order, wrapping
the entry after the last tag. Trailing actions reserve space in the
entry row, leaving the full field width available to preceding tag rows. The caller manages tag entry, removal, and validation.
Disabling the field keeps the entire Input at full opacity, including the
native control. Its value and placeholder use Content Tertiary. Any native
controls in the slots are also disabled.

The phone example places the country flag inside the calling-code selector.
The flag follows the selected code and shares the selector’s tap target.

The demo clears the error after the first edit. Its tag example adds a
nonempty tag on Enter and uses the dismissible Badge in size S with
the inverted tone. A separate Backspace press on an empty entry removes
the last tag and keeps focus in the entry. Holding Backspace can erase
the draft but does not remove tags through key repeat.

## Textarea

Use `as="textarea"` for multiline text. The `rows` prop sets the minimum
height in lines. It defaults to 3 and accepts a minimum of 2. The field grows
with newlines and standard browser wrapping and returns to its minimum height on Clear.
It shares Input sizes S, M, and L, the invalid state, the optional leading icon,
and Clear. The icon and Clear align with the corresponding single-line Input
so they stay beside the first line as the field grows.

Set `maxLength` to show a character count and apply the native editing limit.
The count follows the native limit's UTF-16 counting. It uses Body S and
Content Tertiary in a reserved row below the editable text, with the same
trailing inset as a static suffix in the matching Input size. The `rows` prop
counts editable rows.

## Suggestions

The city search example composes Input with [Menu](menu.md). Base UI
Combobox supplies the listbox, filtering, and selection. Clicking or typing
opens the list and arrows move the highlight without moving focus out of
Input. Enter or a tap applies the highlighted or tapped city, and Escape
dismisses the list. Use MenuItem's end column for supporting details.

## Regression check

With Storybook running, use Node 24 and a local Chromium or Chrome executable.

```sh
CHROMIUM_BIN=/path/to/chromium node scripts/check-input.mjs
```

Pass a Storybook base URL as the first argument to verify a deployment.
The check exercises the Input story. It covers desktop focus
backgrounds during mouse-down and after release in both themes, the initially
filled Search field, first character and Clear in every editable field,
focus preservation with and without prior focus, the expanded hit target,
trailing accessory priority, tag entry and removal, and Textarea growth,
Clear alignment, and character counting at 320–430 px.

On iPhone Safari, repeat the tap, type, and Clear sequence with the software
keyboard open. Add enough tags to wrap, then clear the draft and remove a
tag. Check that the caret follows the final badge, Clear sits on the entry
row, and the spinner remains at the trailing edge.
