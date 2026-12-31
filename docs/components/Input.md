# Input

## Purpose and when to use

Enter or edit text in a full-width field. Use the same field surface for multiline entry or for a native single-choice menu that needs Input styling and accessories.

## When to choose an alternative

Use [Select](Select.md) for a compact native selector, [Radio](Radio.md) when mutually exclusive options should all be visible, and [Slider](Slider.md) for direct adjustment of a bounded value. Use [Field](Field.md) around Input when the control needs a visible label, hint, or error.

## Public API and composition

```tsx
<Field label="Project name" required>
  {controlProps => <Input {...controlProps} name="projectName" />}
</Field>
<Input as="textarea" aria-label="Project notes" rows={3} maxLength={300} />
```

| Form | API |
| --- | --- |
| Single-line text | The default renders a native input. Pass the native type, value, and form attributes for the task. |
| Multiline text | Set `as="textarea"`. Supports size, invalid state, a leading icon, and Clear. `rows` defaults to three and is clamped to at least two. Set `maxLength` for the native limit and a visible count. |
| Native single choice | Set `as="select"` and supply native options. |
| Accessories | Single-line fields support static `prefix` and `suffix`, named `prefixSelect` and `suffixSelect`, leading and trailing icons, `help`, and `loading`. Affix selects take precedence over static text on the same side. |
| Clear and tags | Clear is enabled by default for editable text. Set `clearAction={false}` to opt out, or pass a label and optional `onClear`. A `tags` slot lays out caller-managed tags before the text entry. |

Set `invalid` for standalone validation or forward the attributes from Field. For searchable suggestions, compose Input with [Menu](Menu.md) and the combobox behavior shown in Storybook. Keep focus in the input while the active suggestion moves.

## Anatomy

The native input, textarea, or select spans the surface and owns its background and focus treatment. Leading and trailing layers reserve space for accessories. Static affixes and decorative icons let pointer input reach the native control. Interactive accessories retain their own activation and keyboard stops.

## Layout and geometry

| Size | Single-line minimum height | Auto radius |
| --- | --- | --- |
| S | `--blank-spacing-24` plus twice `--blank-spacing-8` | Radius M |
| M (default) | `--blank-spacing-24` plus twice `--blank-spacing-12` | Radius L |
| L | `--blank-spacing-24` plus twice `--blank-spacing-16` | Radius L |

The standard leading inset is `--blank-spacing-16`, with `--blank-spacing-12` for a leading icon. Editable text starts immediately after a static prefix. Tags and entry flow in order, with the caret after the final tag. Trailing actions reserve space on the entry row so earlier tag rows can use the full field width.

Textarea grows with the content and keeps its leading icon and Clear on the first line. The count has a reserved row below the editable text. Clear extends its pointer target by `--blank-spacing-10` on each side, with adjacent accessories retaining priority.

## States and behavior

- Focus uses Bg Neutral Focus in Light and Neutral 400 at 10% opacity in Dark. In Dark, a focused invalid field keeps its resting Bg Danger Secondary surface. On desktop the focus background takes precedence over the press overlay while the pointer is still down. Input uses an inset focus edge sized by `--blank-stroke-s`, with the action or danger color for the field state. Forced colors use a system focus outline.
- Enabled full-field selects use a pointer cursor over the value and chevron.
- Clear appears when an editable native control has a value. By default it empties the value and dispatches a bubbling input event. A pointer press preserves focus if the main control was already focused. Tag fields retain Clear's space on the entry row. Clear is unavailable for select, disabled, and read-only controls.
- The caller owns tag entry and removal. In the Storybook pattern, Enter adds a nonempty tag, and a separate Backspace on an empty draft removes the last tag without removing more through key repeat.
- Disabled controls use Content Tertiary for text, placeholders, and leading icons while retaining full opacity. Native interactive accessories inherit disabled behavior from the enclosing fieldset. Loading adds a decorative spinner and sets `aria-busy` on the main control.
- Textarea returns to its minimum height after clearing. Its count follows the native UTF-16 limit.

## Token assignments

Input defaults to Auto. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

Use Neutral Tertiary for the resting surface. The focused surface uses Neutral Focus in Light and Neutral 400 at 10% opacity in Dark. Resting text uses Content Primary. Resting affixes and icons use Content Secondary. Invalid uses Danger Secondary for the resting background, Danger Primary for the entered text, and Content Danger Secondary for affixes, placeholders, and leading icons. Use Body M metrics for field text, with a 16 px minimum font size, and Body S for the textarea count.

## Accessibility

Name the native control with an associated label or `aria-label`. Give each interactive accessory its own name and keep its keyboard stop. Forward Field's control ID, required state, and description when composing. Textarea adds the count to the supplied `aria-describedby`. Localize the default Clear name through `clearAction` when needed.

## Verification

Hover a visible Clear control and check that its glyph goes from 30% to 50% ink while the button background stays transparent. Verify that keyboard focus remains visible. Check for the pointer cursor over both the value and chevron of an enabled full-field select.

Review the [Input story](../../src/components/Input/Input.stories.tsx) in Light and Dark. Run these checks locally before deployment for layout, focus, Clear, or tag changes. Include tag and focus checks when changing trailing accessories.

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

[React implementation](../../src/components/Input/Input.tsx) · [Styles](../../src/components/Input/Input.css) · [Shared verification guide](../verification.md)
