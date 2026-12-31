# Checkbox

## Purpose and when to use

Let users select an independent option or any combination of options. Use a mixed parent checkbox to summarize a partially selected group.

## When to choose an alternative

Use [Radio](Radio.md) when choices are mutually exclusive, [Toggle](Toggle.md) for an on/off setting, and [Bookmark](Bookmark.md) to save or unsave an item.

## Public API and composition

```tsx
<Checkbox name="topics" value="design" label="Design" defaultChecked />
<Checkbox
  label="Select all topics"
  checked={allSelected}
  indeterminate={someSelected && !allSelected}
  onChange={event => setAllSelected(event.currentTarget.checked)}
/>
```

Use `defaultChecked` for local selection or `checked` with `onChange` when the caller owns it. Derive `indeterminate` from child selections and update those selections in the caller. Set `invalid` for a validation error and use `aria-describedby` to associate the visible message. Native input props include `name`, `value`, `required`, and `disabled`.

## Anatomy

A wrapping label contains the native checkbox, a decorative square indicator, and optional visible label text. The indicator contains separate centered checkmark and minus glyphs. The checkbox owns focus, activation, and form participation.

## Layout and geometry

The nonshrinking control area uses `--blank-spacing-24` on both axes. Its centered square uses `--blank-spacing-20`, the Checkbox radius, and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation). The Body M label aligns at the top and sits `--blank-spacing-8` from the control. The empty indicator uses a 1.5 px border using `--blank-stroke-m`. Selection and press feedback keep the label and hit area in place.

## States and behavior

- Unchecked shows a transparent square with an inset edge. Checked and mixed use a filled square with a checkmark or minus. Mixed takes precedence in the artwork when both states are set.
- Hover on a fine pointer and press use the active edge for unchecked and the active fill for checked and mixed. Disabled uses neutral treatment even when invalid.
- The fill updates immediately and the glyphs fade over 100 ms. Press scales the enabled indicator to 95% over 100 ms and returns over 160 ms. Reduced motion switches states immediately.
- Forced colors reveal the native checkbox in place of the custom indicator. Visible keyboard focus fills the empty indicator and uses the active edge. Hover and focus use the active checked or mixed fill. Invalid indicators keep the danger treatment.

## Token assignments

In Tools → Radii, check both states at 6 px in Auto at 100% and circular in Full.

| State or part | Assignment |
| --- | --- |
| Label and empty edge | Content Primary label, Content Tertiary resting edge, and Border Active Neutral Primary edge on hover, press, or keyboard focus. Keyboard focus also fills the empty indicator with Bg Active Neutral Tertiary, or Bg Danger Secondary when invalid. |
| Checked and mixed | Bg Action Primary at rest and Bg Active Action Primary on hover, press, or keyboard focus, with Static Content White marks. |
| Invalid and enabled | Danger Primary label, Border Danger Secondary when unchecked at rest, on hover, and during pointer press, Border Active Danger Primary on keyboard focus, and danger background roles when checked or mixed. |
| Disabled | Bg Neutral Tertiary fill, Content Tertiary label, and Static Content Tertiary marks. |

## Accessibility

Supply a visible `label` or an `aria-label`. Group related options in a native fieldset with a legend. Tab focuses the control and Space activates it. The native input exposes checked and mixed states. Associate a visible validation message when marking the control invalid.

## Verification

Review the [Checkbox story](../../src/components/Checkbox/Checkbox.stories.tsx) in Light and Dark. Check unchecked, checked, mixed, invalid, and disabled combinations. Check that the unchecked border has even weight on all sides and changes color over a transparent center on hover. Check the fill on keyboard focus. For interaction changes, exercise label clicks, Tab and Space, parent-to-child selection updates, and native form submission. Confirm visible focus, immediate state changes with reduced motion, and the native indicator in forced colors.

[React implementation](../../src/components/Checkbox/Checkbox.tsx) · [Styles](../../src/components/Checkbox/Checkbox.css) · [Shared verification guide](../verification.md)
