# Field

## Usage contract

Use Field when a form control needs a visible label, hint, or validation
message. Compose it with [Input](input.md), a native control, or a custom
control that forwards the supplied attributes. Use a native `fieldset`
and `legend` to label a group of options.

```tsx
<Field label="Email" required hint="We’ll use this to contact you.">
  {controlProps => <Input {...controlProps} name="email" type="email" />}
</Field>
```

- Forward the render function’s `id`, `required`, `aria-invalid`, and
  `aria-describedby` to the control. Merge existing description IDs with the
  supplied ID. Provide an accessible name on the control when omitting `label`.
- An `error` replaces the hint, marks the control invalid through the
  supplied attributes, and is announced through a polite live region.
  The caller controls when validation runs and when the error clears.

[React API](../../src/components/Field/Field.tsx) ·
[Storybook examples](../../src/components/Field/Field.stories.tsx)

## Design and implementation

Validate after blur or submit, and clear a resolved error during input.
Use `controlId` to override the generated control ID.

The label is inline within its row. Clicking the label text focuses the
control through the native HTML `label`/`for` association. Suppress the label's native tap highlight
with `-webkit-tap-highlight-color: transparent`, retaining control focus feedback.

The Figma reference is node 268:24393 in Blank Design System. Label is Body M
Emphasis in Content Secondary; hint is Body S Regular in Content Secondary.
Both gaps are 8 px (reduced from the Figma reference's 12 px). Required markers and error messages use Content Danger
Primary. The existing Input and email-2 stroke icon reproduce the reference
control. Field adds no control styling or input interaction changes.

`hintIcon` adds an optional decorative gray icon before the hint. Match ListItem
Body S sizing: 16 × 16 px with 4 px to the text. Keep the icon and text inline,
with a −3 px baseline offset for the icon; wrapped lines start at the full hint's
inline-start edge, underneath the icon. Hide the hint icon when an error replaces
the hint. The textarea story temporarily uses a long label with natural wrapping
and no explicit line breaks, alongside a wrapping icon hint.

Field is full width and has no screen padding: the containing layout owns the
24 px screen inset, avoiding duplicated insets in rows. FieldRow keeps a 16 px
gap, defaults to equal columns, and accepts relative weights such as `[2, 1]`.
Columns stay on one row; callers should stack complex fields at appropriate
breakpoints. Long labels and messages wrap without forcing wider columns.

Verify label-click focus, unique IDs, required state, description/error linkage,
error replacement and recovery, textarea and select composition, 50/50 and 2/1
rows, narrow viewport overflow, and both themes. Physical iPhone Safari testing
must be reported separately from desktop browser checks.

The Field story also shows a single Checkbox, a vertical checkbox group,
a single Radio and a vertical radio group, followed by a full-width Button. For groups, omit
Field's single-control label and place a native fieldset/legend in its content;
style the legend as a Field label. Link the hint to the group and its controls,
give each option its own label, and use one shared name for the radio options.
Keep 8 px between options in both vertical groups. The single Checkbox and
checkbox group include long labels with natural wrapping and no explicit breaks.
