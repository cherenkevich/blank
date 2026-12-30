# Button

## Purpose and when to use

Run an action or submit a form. Use a visible label when the action needs words. Use an icon-only button when the icon is recognizable in context and the action has an accessible name.

## When to choose an alternative

Use a link for navigation, [GhostButton](GhostButton.md) for compact text actions within content, and [ButtonGroup](ButtonGroup.md) to arrange actions at the bottom of a screen.

## Public API and composition

```tsx
<Button type="submit" label="Save changes" />
<Button icon={<Icon name="email-2" variant="stroke" />} aria-label="Send email" />
```

Pass `label` with optional `leadingIcon` and `trailingIcon`, or pass `icon` with `aria-label`. Defaults are `type="button"`, `size="m"`, and `variant="primary"`. Use `type="submit"` for form submission. The button forwards native button attributes.

Use `primary` for the main action, `secondary` for a neutral supporting action, `outline` for a neutral filter with a visible edge, and `tertiary` for a supporting action with a transparent resting surface. Use `floating` for an elevated white control, `warning` for a cautionary action, and `danger` for a destructive action.

Use `indicator` to attach a dot, count, or compact label through [Badge](Badge.md). The default placement is the upper trailing corner. Set `indicatorPlacement="inline"` on a text button to put the marker after its label. Use `fullWidth` to fill the available width with a text button, including while loading.

## Anatomy

A native button owns the hit area and anchor rectangle. Its inner surface contains the icon or label and optional accessories. Loading replaces the visible content with a centered [Spinner](Spinner.md). Corner markers sit on the surface outside the content row.

## Layout and geometry

| Size | Minimum height | Icon slot | Count / compact label marker |
| --- | --- | --- | --- |
| XS | `--blank-spacing-32` | `--blank-spacing-16` | Badge XS |
| S | `--blank-spacing-40` | `--blank-typography-body-s-line-height-compact` | Badge XS |
| M | `--blank-spacing-48` | `--blank-spacing-20` | Badge S |
| L | `--blank-spacing-56` | Body L line-height token | Badge M |

Icon-only and loading buttons use the height token as their width, with full-width text buttons retaining their available width. The label stays on one line and truncates with an ellipsis when space is limited. Icon slots keep their assigned size. Leading and trailing icons shift toward their respective outer edge. The offset is `--blank-spacing-1` in XS, `--blank-spacing-2` in S, a local 3 px in M, and `--blank-spacing-4` in L.

Dots default to Badge XS on icon-only buttons and XS text buttons, and Badge XS Large on other text sizes. Override the dot size when needed. XS count and compact label markers render visually as dots.

## States and behavior

- Loading sets `aria-busy` and keeps native activation available. Set `disabled` if the action must be unavailable while work runs.
- Loading uses a neutral Spinner for Secondary, Outline and Tertiary. Other variants use the button foreground.
- Hover on a fine pointer and pointer press use the active color or elevation. Press scales the inner surface to 97% in XS through M and 98.5% in L. Compression takes 100 ms and return takes 160 ms. Reduced motion skips the scale and transitions.
- Visible keyboard focus uses the hover colors or elevation. Forced colors use a Highlight surface with HighlightText.

## Token assignments

Button defaults to Full. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

| Variant or part | Assignment |
| --- | --- |
| Primary | Action Primary background roles and Static Content Inverted Primary. |
| Secondary | Neutral Tertiary background roles and Content Primary. |
| Outline | Transparent with Content Primary and a 1 px inset shadow (`--blank-stroke-s`). Resting and disabled buttons share Border Neutral Secondary. Enabled buttons use Neutral Primary on hover and press. Keyboard focus adds an inset Action Primary outline. |
| Tertiary | Transparent at rest. Action Secondary active background and Action Primary content roles. |
| Floating | Static White background with Static Content Primary. Elevation M at rest and S on hover or press. |
| Warning and Danger | Their respective semantic background roles for rest and active states, with Static Content Inverted Primary. |
| Shape and typography | `--blank-radius-full` with [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation). Label family and weight, with size and line-height tokens from Body S in XS and S, Body M in M, and Body L in L. |

## Accessibility

Give icon-only actions an explicit `aria-label`. Keep the action name stable during loading. Give meaningful dots an indicator `label`. For counts and compact labels, the description defaults to the indicator value. Supply a label when the value needs context. The component appends that description to any caller-provided `aria-describedby`.

## Verification

Review the [Button story](../../src/components/Button/Button.stories.tsx) in Light and Dark. Check text and icon-only forms, their active and disabled treatments, and indicator sizing. Compare each variant’s hover and visible keyboard focus treatments with the pointer outside the button during keyboard checks. Check the focused surface and its text in forced colors. For interaction changes, verify keyboard and pointer activation, form submission, loading with and without `disabled`, accessible name and description, and reduced motion. When changing press geometry, confirm that the hit area and floating-panel anchor stay steady.

[React implementation](../../src/components/Button/Button.tsx) · [Styles](../../src/components/Button/Button.css) · [Shared verification guide](../verification.md)
