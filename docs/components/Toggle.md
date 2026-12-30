# Toggle

## Purpose and when to use

Turn a binary setting on or off, such as email notifications. Keep the setting name stable in both states.

## When to choose an alternative

Use [Checkbox](Checkbox.md) for an independent selection in a form or list, [Bookmark](Bookmark.md) to save an item, or [Segments](Segments.md) to switch views.

## Public API and composition

```tsx
<Toggle label="Email notifications" defaultChecked />
```

Pass a visible `label` or an `aria-label`. Use `defaultChecked` for local state, or `checked` and `onChange` when the caller owns the setting and its persistence. Size defaults to M. Pass native `id`, `name`, `value`, `disabled`, and `aria-describedby` as needed. In a [ListItem](ListItem.md), use M by default and pass the input ID to `action={{ controlId }}` when the whole row should toggle the same input.

## Anatomy

A wrapping label contains a native checkbox with switch semantics, a decorative track and thumb, and optional visible text. The checkbox owns the checked state, focus, and activation.

## Layout and geometry

| Size | Track width | Track height | Thumb width |
| --- | --- | --- | --- |
| S | `--blank-spacing-48` | `--blank-spacing-24` | 30 px |
| M | `--blank-spacing-64` | 28 px | 38 px |

The thumb fills the track height inside the `--blank-spacing-2` inset. Its travel is the track width minus the thumb width and the two insets. The optional Body M label sits `--blank-spacing-8` from the track. The track and thumb suppress text selection. The label remains selectable.

## States and behavior

- A tap on the track or label, or Space on the focused switch, changes the native checked state. The thumb settles over 160 ms and can reverse from its current position. Press scales the thumb to 95% over 100 ms and releases over 160 ms. Reduced motion skips the press scale and makes thumb position changes immediate.
- The track permits vertical scrolling and pinch zoom. A dominant horizontal movement of 4 px claims the drag. The thumb follows the pointer in the inline direction and the track previews the state at the midpoint. Beyond either end, the outer edge stays at the inset while the thumb compresses by up to 16%.
- Releasing a drag commits the native checked state before settling. Canceling or disabling mid-drag restores the current state. Disabled switches ignore further gestures.
- Forced colors show the native checkbox and hide the custom track. In standard colors, visible keyboard focus uses the track’s hover color for the current state. The thumb still shows whether the switch is on.

## Token assignments

Full is the default. The thumb radius follows the track minus its inset. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

| Part or state | Assignment |
| --- | --- |
| Off | Bg Neutral Secondary. Hover on a fine pointer and visible keyboard focus mix in Content Primary at `--blank-opacity-20`. The off drag preview mixes in Static Bg Black at a local 8% weight. |
| On | Bg Positive Primary. Hover, visible keyboard focus, and the on drag preview use Bg Active Positive Primary. |
| Thumb | Static Bg White. Track and thumb use Radius Full and shared corner smoothing. |
| Disabled | Bg Neutral Tertiary track, Content Tertiary label, and a thumb using Layer Page in Light and Layer Panel in Dark at `--blank-opacity-80`. |

## Accessibility

Name the actual switch with its visible label or `aria-label`. Its checked state communicates on or off. Use `aria-describedby` for supporting information. Keep the track and thumb hidden from assistive technology and preserve keyboard access when the switch is composed into a row.

## Verification

Review the [Toggle story](../../src/components/Toggle/Toggle.stories.tsx) in Light and Dark. Check both sizes, stable naming, label and keyboard activation, disabled behavior, and forced colors. Compare hover and visible keyboard focus on the on and off tracks. For gesture changes, run the [shared drag checks](../verification.md#check-horizontal-gestures) against Storybook. Check off-track dragging, cancellation, midpoint commit, and vertical scrolling. Repeat touch gestures in Safari on a physical iPhone and report that result separately.

[React implementation](../../src/components/Toggle/Toggle.tsx) · [Styles](../../src/components/Toggle/Toggle.css) · [Shared verification guide](../verification.md)
