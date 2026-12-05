# GhostButton

## Purpose and when to use

Run a compact text action in a row, message, or subheading. Use it where the surrounding content provides the context for the action.

## When to choose an alternative

Use [Button](Button.md) when the action needs a full button surface or an icon-only layout. Use a link when the action navigates to a URL. Use [Select](Select.md) when the user chooses a value from a compact native menu.

## Public API and composition

```tsx
<GhostButton label="Dismiss" hasChevron={false} onClick={dismissMessage} />
```

Pass a visible `label` and optional `leadingIcon` or `trailingIcon`. The chevron is visible by default. Set `hasChevron={false}` for plain text or to show only the icons supplied by the caller. Size defaults to `m` and the native button defaults to `type="button"`. It accepts native button attributes, including `disabled`.

In a [ListItem](ListItem.md) trail, use M, turn off the chevron, and use only the optional leading icon. Keep the row and its independent action separately operable.

## Anatomy

A native button owns activation and the hit area. An inner row contains the leading icon, label, trailing icon, and optional navigation chevron. Press motion affects the inner row, keeping the button's hit area steady.

## Layout and geometry

The resting surface is transparent. The button has zero padding by default and its content stays on one line. In [Snackbar](Snackbar.md), shared styles supply action padding and allow the label to wrap. Each supplied icon sits `--blank-spacing-6` from the label.

| Size | Text size and line height | Supplied icon slot |
| --- | --- | --- |
| XS | Body XS size and line height | `--blank-spacing-16` |
| S | Body S size and compact line height | `--blank-typography-body-s-line-height-compact` |
| M | Body M size and compact line height | `--blank-spacing-20` |

The separate chevron uses its shared default width in S. XS subtracts `--blank-spacing-2` from `--blank-spacing-16`, and M uses `--blank-spacing-20`.

## States and behavior

- Hover on a fine pointer and pointer press use the active action foreground. Disabled uses the tertiary foreground and prevents activation.
- Pointer press scales the content to 97% over 100 ms and returns over 160 ms. The scale is skipped when keyboard focus styling is active or reduced motion is requested. Color feedback remains available on press.
- Keyboard activation follows native button behavior. Visible keyboard focus uses the active foreground and underlines the label. Hover changes the foreground only. Forced colors use a system focus fill and foreground.

## Token assignments

Use the Body M font family and emphasis weight across sizes. The size-specific typography and icon slots come from the [shared sizing stylesheet](../../src/components/shared/button-sizing.css). The foreground uses `--blank-color-content-action-primary` at rest, `--blank-color-content-active-action-primary` on hover and press, and `--blank-color-content-tertiary` when disabled.

## Accessibility

Give the visible label an action-specific name. The icon slots and chevron are decorative. Keep visible keyboard focus and verify Enter and Space activation. Use native `disabled` to make the action unavailable.

## Verification

Review the [GhostButton story](../../src/components/GhostButton/GhostButton.stories.tsx) in Light and Dark. Check all sizes with and without icons and chevrons. For interaction changes, check keyboard activation, disabled behavior, pointer feedback, and reduced motion. Compare hover and keyboard focus on standalone and embedded actions in Light, Dark, and forced colors. For sizing changes, compare shared typography with Select, verify ListItem trail alignment, and check a wrapping Snackbar action at narrow widths.

[React implementation](../../src/components/GhostButton/GhostButton.tsx) · [Styles](../../src/components/GhostButton/GhostButton.css) · [Shared verification guide](../verification.md)
