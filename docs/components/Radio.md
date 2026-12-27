# Radio

## Purpose and when to use

Let the user choose one option from a group of visible, mutually exclusive choices.

## When to choose an alternative

Use [Checkbox](Checkbox.md) for independent choices, [Select](Select.md) for choices in a compact menu, and [Toggle](Toggle.md) for an on/off setting.

## Public API and composition

```tsx
<fieldset>
  <legend>Delivery</legend>
  <Radio name="delivery" value="standard" label="Standard" defaultChecked />
  <Radio name="delivery" value="express" label="Express" />
</fieldset>
```

Use a shared `name` and distinct `value` strings within each native group. Use `defaultChecked` for an initial selection or manage `checked` with `onChange`. Pass the native `required` or `disabled` state when needed. Set `invalid` and connect a visible validation message through `aria-describedby`.

To activate Radio through a [ListItem](ListItem.md), pass its unique input ID to the row's `action={{ controlId }}`.

## Anatomy

A wrapping label contains a native radio input, a decorative circular indicator, and optional visible text. The selected indicator has a centered dot. The native input owns focus, group selection, and form participation.

## Layout and geometry

The nonshrinking control area uses `--blank-spacing-24` on both axes. The indicator uses `--blank-spacing-20`; the selected dot uses `--blank-spacing-8` and sits out of flow. Both use Radius Full to remain circular. The Body M label top-aligns with the control and uses `--blank-spacing-8` for the gap. The empty indicator uses a 1.5 px border using `--blank-stroke-m`.

## States and behavior

- Unchecked shows a transparent circle with an inset edge. Checked shows a filled circle and a contrasting dot. Native radio inputs enforce mutual exclusion.
- Hover on a fine pointer and press use active edge or fill colors. Press scales the enabled indicator to 95% over 100 ms and returns over 160 ms. Reduced motion skips the scale. The label and hit area stay fixed.
- Invalid enabled options use danger colors. Disabled options keep neutral styling. Forced colors reveal the native input in place of the custom indicator.
- Hover and visible keyboard focus share the empty indicator fill and active edge, or the active selected fill. Invalid indicators keep the danger treatment.

## Token assignments

Radio always uses `--blank-radius-full` and is excluded from Tools → Radii.

| State or part | Assignment |
| --- | --- |
| Label and empty edge | Content Primary label, Content Tertiary resting edge, and Border Active Neutral Primary edge on hover, press, or keyboard focus. Keyboard focus also fills the empty indicator with Bg Active Neutral Tertiary, or Bg Danger Secondary when invalid. |
| Selected | Bg Action Primary at rest and Bg Active Action Primary on hover, press, or keyboard focus, with a Static Bg White dot. |
| Invalid and enabled | Danger Primary label, danger edges when unchecked, and danger fills when selected. |
| Disabled | Content Tertiary label. Unchecked uses Bg Neutral Tertiary. Selected uses Static Bg Neutral Secondary and a Static Content Tertiary dot. |

## Accessibility

Use a native fieldset and legend to name the group. Give each option a visible label or an accessible name. Native Tab, arrow-key, and Space behavior applies. Keep the indicator hidden from assistive technology and associate visible errors with the affected controls.

## Verification

Review the [Radio story](../../src/components/Radio/Radio.stories.tsx) in Light and Dark. Check selected, unchecked, invalid, and disabled combinations. Check that the unchecked border has even weight on all sides and changes color over a transparent center on hover. Check the fill on keyboard focus. For interaction changes, verify label activation, arrow-key navigation, group exclusivity, and form submission. Check visible focus, reduced motion, and the native indicator in forced colors. When changing row composition, exercise both the Radio and the surrounding ListItem hit area.

[React implementation](../../src/components/Radio/Radio.tsx) · [Styles](../../src/components/Radio/Radio.css) · [Shared verification guide](../verification.md)
