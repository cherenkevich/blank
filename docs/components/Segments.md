# Segments

## Purpose and when to use

Switch between related views or presentations in one track. Use it when all choices should remain visible within the available width.

## When to choose an alternative

Use [Tabs](Tabs.md) when labels need a horizontally scrolling row, [Radio](Radio.md) for a native mutually exclusive form choice, and [Toggle](Toggle.md) for a binary setting.

## Public API and composition

```tsx
<Segments
  label="Activity view"
  defaultValue="recent"
  items={[
    { value: 'recent', label: 'Recent', panel: <RecentActivity /> },
    { value: 'saved', label: 'Saved', panel: <SavedActivity /> },
  ]}
/>
```

Give each item a unique `value` and a `label`. Use `defaultValue` for local selection or `value` with `onValueChange` for controlled selection. Pass each item's `panel` or a single `sharedPanel`. Use `disabled` for unavailable items. If the requested value is unavailable, the first enabled item is shown.

Text items accept a Badge `indicator` and, in L, a `subline`. Use `iconOnly` with one icon and a label per item. Icon-only groups use Hug. Text groups default to Hug and can use `layout="fill"`.

## Anatomy

A tablist contains the native tab buttons and a separate decorative selection highlight. The selected tab controls its associated panel. Labels, icons, sublines, and markers belong to their tab's hit area.

## Layout and geometry

| Size | Track minimum height | Default tab inline padding | Default marker |
| --- | --- | --- | --- |
| XS | `--blank-spacing-32` | `--blank-spacing-12` | Badge XS |
| S | `--blank-spacing-40` | `--blank-spacing-16` | Badge S |
| M (default) | `--blank-spacing-48` | `--blank-spacing-24` | Badge M |
| L | `--blank-spacing-56` | `--blank-spacing-24` | Badge M |

Track inset and tab gaps use `--blank-spacing-2`. Hug fits content and can shrink to the available width. Fill divides the width evenly and can reduce padding. Icon-only tabs use the track height minus its two insets for the square footprint. Labels and sublines truncate independently, while markers retain their size. XS markers can display text values as dots and retain their accessible names. Disabled tabs hide their markers.

## States and behavior

- The selected tab is the keyboard entry point. Left and Right move focus, wrap, and skip disabled items. Home and End move to the first or last enabled item. Enter and Space activate the focused tab.
- Inactive panels stay mounted. A shared panel stays mounted and takes its accessible name from the selected tab.
- The selection highlight moves and resizes over 160 ms after pointer activation. Keyboard activation and reduced motion update its position immediately.
- Drag from the selected tab. Claim horizontal movement after 4 px of horizontal intent while allowing vertical scrolling and pinch zoom. Once claimed, retain the drag through vertical drift. The highlight follows the pointer and interpolates between enabled tab widths. At the ends, the outer edge stays at the track inset while the highlight compresses. Release selects the closest enabled tab. Cancellation restores the current selection.
- Hover and visible keyboard focus dim enabled tab content, including on the selected tab, using `--blank-opacity-80`. Press dims enabled, unselected content. In forced colors, a system fill identifies focus and an inset border identifies the selected segment.

## Token assignments

Auto follows the track size. The inner radius subtracts the track inset. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

Use Bg Neutral Tertiary for the track and Bg Neutral Focus with Elevation S for the active highlight in both themes. Use the size-specific track and tab radii with shared corner smoothing. Labels use the Label family and weight with compact Body XS, S, or M metrics by size. The L subline uses Body XS Compact and Content Secondary when enabled.

## Accessibility

Name the tablist and every tab, including icon-only tabs. Label markers that convey additional information. Keep focus distinct from selection, including on the selected tab in forced colors. The panel keeps its relationship to the active tab. Keep text inside panels selectable.

## Verification

Review the [Segments story](../../src/components/Segments/Segments.stories.tsx) in Light and Dark. Check narrow Hug and Fill layouts, icon-only tabs, long labels and sublines, markers, and disabled items. Verify manual keyboard activation and panel state retention. Compare the selected segment with and without visible keyboard focus in Light, Dark, and forced colors. Move focus to an unselected segment and verify that the selected segment retains its highlight. For drag changes, run the [shared drag checks](../verification.md#check-horizontal-gestures) against Storybook. Check off-surface dragging, reversal, cancellation, and vertical scrolling. Repeat touch gestures in Safari on a physical iPhone and report that result separately.

[React implementation](../../src/components/Segments/Segments.tsx) · [Styles](../../src/components/Segments/Segments.css) · [Shared verification guide](../verification.md)
