# Tabs

## Purpose and when to use

Switch between related panels in a row that can scroll horizontally. Use Tabs when labels should stay on one line and may exceed the available width.

## When to choose an alternative

Use [Segments](Segments.md) when all choices should fit in one track. Use links for navigation between pages and [Radio](Radio.md) for a mutually exclusive form value.

## Public API and composition

```tsx
<Tabs
  label="Project sections"
  defaultValue="overview"
  items={[
    { value: 'overview', label: 'Overview', content: <ProjectOverview /> },
    { value: 'activity', label: 'Activity', content: <ProjectActivity /> },
  ]}
/>
```

Give each item a unique `value`, a visible `label`, and panel `content`. The item label accepts text or inline content such as a group of noninteractive badges. Give abbreviated badges accessible names. Set `disabled` for an unavailable tab. Use `defaultValue` for initial selection or `value` with `onValueChange` for controlled selection. Use `size="s"` for a compact row. Size M is the default. An optional Badge `indicator` follows the label and defaults to the tab size. Use XS or XS Large for a compact dot.

## Anatomy

A horizontal scroller contains the Base UI tablist, native tab buttons, and one decorative pill behind the active tab. Each tab has an associated panel. The containing screen owns the spacing and layout of panel content.

## Layout and geometry

| Size | Minimum tab height | Inline padding | Marker gap and neighboring overlap |
| --- | --- | --- | --- |
| S | `--blank-spacing-32` | `--blank-spacing-12` | `--blank-spacing-4` |
| M | `--blank-spacing-40` | `--blank-spacing-16` | `--blank-spacing-6` |

Tabs are content-sized and stay on one line. The row scrolls without a visible scrollbar and uses `--blank-spacing-24` at each inline edge. Inside [Island](Island.md), the row uses the containing Island’s 16 px inset. The active pill matches the active tab's measured position and width.

## States and behavior

- On entry from another screen with a preselected tab, the screen scrolls the row only if the tab is partly or fully outside the visible area. Center the tab as far as the available horizontal scroll allows.
- Pointer selection within the screen updates the active panel and preserves the row’s scroll position. The shared pill moves and resizes over 160 ms.
- Keyboard focus activates the tab, including when moving with the arrow keys. The pill updates immediately on visible keyboard focus or with reduced motion.
- Enabled tabs use a neutral fill on visible keyboard focus. The fill overlays the active pill on the selected tab. Forced colors use a system focus fill and retain the selected tab’s inset edge.
- Disabled tabs use tertiary content and are unavailable for activation.

## Token assignments

Tabs defaults to Full. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

Use Body S Emphasis or Body M Emphasis according to size. Tabs use Content Primary on a transparent background. The active pill uses `--blank-color-bg-active-neutral-tertiary`. Visible keyboard focus uses `--blank-color-bg-neutral-secondary`. Tab buttons and the pill use Radius Full and [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation).

## Accessibility

Give the tablist an accessible name and each tab a clear visible label. Label any marker that conveys information beyond the tab text. Base UI supplies tab and panel relationships, selection, and keyboard navigation. Keep focus visible alongside selection, including in forced colors.

## Verification

Review the [Tabs story](../../src/components/Tabs/Tabs.stories.tsx) in Light and Dark. Check both sizes, long labels, markers, and scrolling in a narrow container. Verify that arrow navigation skips disabled tabs, activates the focused panel, and keeps the focused tab visible. Compare pointer animation with keyboard and reduced-motion behavior. Compare the selected tab with and without keyboard focus in Light, Dark, and forced colors. Keep the pointer outside the row during keyboard checks. Verify that the focused selected tab still shows the selection treatment. In [Reminders](../../src/examples/ReminderTagDetail.tsx), enter from another screen with a visible tag and with a clipped tag. Verify that the row stays at its initial position for the visible tag and centers the clipped tag as far as the scroll bounds allow. Select a different visible tab and verify that the row retains its position.

[React implementation](../../src/components/Tabs/Tabs.tsx) · [Styles](../../src/components/Tabs/Tabs.css) · [Shared verification guide](../verification.md)
