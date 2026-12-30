# Bookmark

## Purpose and when to use

Let users save or unsave a specific item, such as a collection or an article.

## When to choose an alternative

Use [Toggle](Toggle.md) for an on/off setting and [Checkbox](Checkbox.md) for an independent selection in a form or list.

## Public API and composition

```tsx
<Bookmark
  aria-label="Save collection"
  checked={saved}
  onChange={event => setSaved(event.currentTarget.checked)}
/>
```

Use `icon="heart"` for a heart. The default icon is `bookmark`. Both use the same checked and unchecked states.

Use `defaultChecked` for local state or `checked` with `onChange` when the caller owns state. The caller handles persistence. The native input accepts `id`, `name`, `value`, `disabled`, and `aria-describedby`. In a [ListItem](ListItem.md), place Bookmark in the lead or trail as an independent control with its own hit area.

## Anatomy

A native checkbox fills the root. Decorative [Icon](Icon.md) artwork renders the selected pictogram in stroke or fill over the input. The input owns focus, activation, and form participation.

## Layout and geometry

Use `--blank-spacing-24` for both the square hit area and icon size. The hit area stays transparent with no corner radius. Press motion scales the artwork and keeps the hit area steady.

## States and behavior

- Unchecked shows the stroked bookmark. Checked shows the filled bookmark. Pointer activation and Space change the native checked state.
- Disabled checked uses a neutral fill in standard color modes.
- Disabled prevents activation and dims the artwork in standard color modes. Forced colors use the system disabled color.
- Pointer press dims the artwork. With reduced motion off and keyboard focus styling inactive, it also scales the artwork to 95% in 100 ms, with a 160 ms return. Reduced motion keeps the opacity feedback and skips the scale.
- On hover, the enabled outline uses Content Secondary and the red fill shifts toward Red 700.
- Visible keyboard focus uses an offset outline in both states. Forced colors use Highlight for the outline. The stroke and fill artwork still identify the checked state.

## Token assignments

Only the artwork changes with selection. Bookmark is excluded from Tools → Radii.

| State or part | Assignment |
| --- | --- |
| Unchecked artwork | `--blank-color-content-tertiary` |
| Disabled checked fill | `--blank-color-content-tertiary` |
| Checked artwork | `--blank-color-content-danger-primary` |
| Disabled and pressed artwork | `--blank-opacity-60` in standard color modes |

## Accessibility

Give the checkbox a stable, item-specific `aria-label`, such as “Save collection.” The native checked state communicates whether the item is saved. The artwork is hidden from assistive technology. Use `aria-describedby` when the control needs an additional description.

## Verification

Review the [Bookmark story](../../src/components/Bookmark/Bookmark.stories.tsx) in Light and Dark. Check both checked states and disabled behavior. For interaction changes, Tab to the control and toggle it with Space, then check pointer press and reduced motion. Verify that the accessible name stays stable while the checked state updates. For focus or color changes, include forced colors and check the lead or trail composition when affected.

[React implementation](../../src/components/Bookmark/Bookmark.tsx) · [Styles](../../src/components/Bookmark/Bookmark.css) · [Shared verification guide](../verification.md)
