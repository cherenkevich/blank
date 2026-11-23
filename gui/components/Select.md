# Select

## Purpose and when to use

Choose one value from a compact native menu. Use Select in a [ListItem](ListItem.md) trail or as a prefix or suffix selector in [Input](Input.md).

## When to choose an alternative

Use Input with `as="select"` for a full-width field, [Radio](Radio.md) when all choices should be visible together, and [Menu](Menu.md) for commands.

## Public API and composition

```tsx
<Select aria-label="Currency" defaultValue="eur">
  <option value="eur">EUR</option>
  <option value="czk">CZK</option>
</Select>
```

Pass native options as children. Use `defaultValue` for an initial selection or `value` with `onChange` when the caller owns selection. Pass native attributes such as `name`, `required`, and `disabled` as needed. Size defaults to M. Use `leadingIcon` for a decorative glyph or image beside the selected value.

For an independent ListItem choice, omit the row action so the selector owns the hit area. As an Input affix, give the selector a name distinct from the main field. For example, name the calling-code selector separately from the phone number field.

## Anatomy

A native select displays the current value and opens the browser's single-choice menu. The optional leading asset and the trailing grabber are decorative overlays. They share the native control's hit area.

## Layout and geometry

| Size | Text size and line height | Grabber and leading asset |
| --- | --- | --- |
| XS | Body XS size and line height | `--blank-spacing-16` |
| S | Body S size and compact line height | `--blank-typography-body-s-line-height-compact` |
| M | Body M size and compact line height | `--blank-spacing-24` |

The select reserves space for the overlays. The grabber uses a `--blank-spacing-2` gap and a `--blank-spacing-4` optical offset toward the inline end. A leading asset adds its width plus `--blank-spacing-8`. The selected value can truncate with an ellipsis when width is constrained.

## States and behavior

- The browser owns option selection, keyboard interaction, and native menu placement. The shared SVG grabber is available on first paint.
- Hover on a fine pointer and visible keyboard focus change the value and grabber together. An Input affix can supply its own foreground treatment. In forced colors, visible focus uses system Highlight.
- Press dims the selector. With motion enabled and keyboard focus styling inactive, press also scales it to 97%. Press timing is 100 ms and release timing is 160 ms. Reduced motion skips the transform.
- Disabled uses the tertiary foreground and disabled opacity. Native disabled behavior prevents activation.

## Token assignments

Select shares the [GhostButton sizing rules](../../src/components/shared/button-sizing.css) for text size and line height, and uses Body M family and emphasis weight. The standalone foreground uses Content Action Primary at rest and Content Active Action Primary on hover and keyboard focus. Press uses `--blank-opacity-80`, and disabled defaults to `--blank-opacity-70`. The option styles request Floating and Content Primary where the browser applies author styles to its native menu.

## Accessibility

Provide an associated label, `aria-label`, or `aria-labelledby` for the actual select. Preserve native option labels and values. The leading asset and grabber are hidden from assistive technology. Keep a visible focus treatment in standard and forced colors.

## Verification

Review the [Select story](../../src/components/Select/Select.stories.tsx) in Light and Dark. Check all sizes, long values, disabled appearance, keyboard focus, and selection. Verify the inline grabber, leading-image hit area, and logical offset. Check independent activation in a ListItem trail and both affix positions in Input. For Input accessory changes, follow the [Input regression checks](Input.md#verification).

[React implementation](../../src/components/Select/Select.tsx) · [Styles](../../src/components/Select/Select.css) · [Shared verification guide](../verification.md)
