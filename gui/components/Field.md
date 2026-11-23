# Field

## Purpose and when to use

Give a form control a visible label, supporting instructions, or a validation message. Use Field with a control that can accept the supplied attributes on its focusable element.

## When to choose an alternative

Use a self-labeling [Checkbox](Checkbox.md) or [Radio](Radio.md) on its own when its label gives enough context. Use a native `fieldset` and `legend` to name a group of options. Field can wrap the group to supply supporting text.

## Public API and composition

```tsx
<Field label="Email" required hint="We’ll use this to contact you." error={emailError}>
  {controlProps => <Input {...controlProps} name="email" type="email" />}
</Field>
```

Pass `label`, `hint`, `hintIcon`, and `error` as needed. The render function supplies `id`, `required`, `aria-invalid`, and `aria-describedby`. Forward them to the control and merge any existing description IDs with the supplied one. Use `controlId` when the control needs a specific ID. When omitting Field's label, give the control its own accessible name.

Use `FieldRow` for fields that belong side by side. Columns are equal by default. Pass relative weights such as `columns={[2, 1]}` for an uneven split. For a group of options, connect the supporting message to the fieldset and relevant controls, and give each option its own label. Radio options in one group share a name.

## Anatomy

A vertical stack contains an optional native label and required marker, the supplied control, and a persistent live region for the active message. A hint can start with a decorative icon. The composed control owns its value, appearance, and interaction.

## Layout and geometry

Field fills its container and uses `--blank-spacing-8` between visible parts. The parent owns screen insets. Labels and messages wrap within their column. The hint icon is inline with the message, with `--blank-spacing-4` after it and a local `-3px` baseline adjustment. Wrapped lines return to the message's inline-start edge.

FieldRow top-aligns its columns with a `--blank-spacing-16` gap. It keeps fields on one row. The caller chooses when to stack them at narrower widths.

## States and behavior

- Clicking the visible Field label uses the native label association to focus or activate the control.
- With a hint, the control receives the hint's description ID. An error replaces the hint, hides the hint icon, and passes `aria-invalid`. When the error clears, the hint returns if supplied.
- The caller owns validation timing. The Blank pattern is to validate on blur or submit and clear a resolved error during input.
- The message region takes up no layout space when empty.

## Token assignments

| Part | Assignment |
| --- | --- |
| Label | Body M Emphasis and `--blank-color-content-secondary`. |
| Hint | Body S Regular and `--blank-color-content-secondary`. The optional icon uses `--blank-spacing-16` for its size and inherits the secondary treatment. |
| Required marker and error | `--blank-color-content-danger-primary`. The error keeps the message typography. |

## Accessibility

Preserve the native label association by passing the supplied ID to the actual control. Use the native required state. The visual asterisk is hidden from assistive technology. Keep the active message associated through `aria-describedby`. Updates are exposed through a polite, atomic live region. The hint icon is decorative.

## Verification

Review the [Field story](../../src/components/Field/Field.stories.tsx) in Light and Dark. Check label activation, unique control IDs, required and invalid states, hint-to-error replacement, and recovery. Check Input, textarea, native select, Checkbox, and Radio compositions. At narrow widths, verify wrapping for long labels and icon hints, and check equal and weighted FieldRows for overflow. Report any physical iPhone Safari testing separately.

[React implementation](../../src/components/Field/Field.tsx) · [Styles](../../src/components/Field/Field.css) · [Shared verification guide](../verification.md)
