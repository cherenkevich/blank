# Segments

## Usage contract

Use Segments to switch between related views in one track. Text segments
can hug their labels or divide the available width equally. Use
[Tabs](tabs.md) when the labels need a horizontally scrolling row.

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

- Give the tablist a label and each item a unique `value` and a `label`.
  For `iconOnly` items, pass an `icon` and keep the label as the accessible name.
- Pass `panel` on each item or use `sharedPanel` for content shared across
  selections. Use `defaultValue` for the initial tab or `value` with
  `onValueChange` for controlled selection.
- Arrow keys move focus. Enter or Space opens the focused panel. Inactive
  panels stay mounted. Verify pointer dragging with the checks below.

[React API](../../src/components/Segments/Segments.tsx) ·
[Storybook examples](../../src/components/Segments/Segments.stories.tsx)

## Design and implementation

Give a trailing Badge marker a label when it conveys information beyond
the tab text.

The default size is M. The [Figma component](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn?node-id=232-4080)
sets the group heights for XS, S, M, and L to 32, 40, 48, and 56 px respectively.

In size L, an item can include a `subline` below its label. It uses
Body XS Compact Regular and the secondary content color. The indicator
stays beside the main label. The track remains 56 px high, and each line
truncates independently when space is limited.

The group size sets the size for text and dot markers. XS uses 6 px.
S uses 18 px for text and 16 px for dots, and M and L use 20 px.
Pass the indicator content and tone on each
item. Choose `size: 'xs'` for a 6 px dot. Choose `size: 'xs-large'`
for a 12 px dot. In XS,
numeric values also render as dots and retain their accessible labels.
The indicator is optional in every size and is hidden on disabled tabs.

Hug is the default layout. Tabs hug their content and shrink when the track
runs out of space. Fill divides the available width equally. In either
layout, labels and sublines truncate with an ellipsis while the indicator
keeps its size. In forced colors the
selected tab has a system Highlight border, with a separate focus outline.

Use `iconOnly` for a Hug group of square tabs in any size. Each item takes
an `icon` and a `label` for its accessible name. The icon slots are 16, 18,
20, and 24 px in XS, S, M, and L. Icon-only tabs use the same focus,
selection, and panel behavior as text tabs.

The selected tab is the entry point for keyboard navigation. Left and right
arrows move focus and wrap around, skipping disabled tabs. Home and End move
to the first and last enabled tab. Enter and Space open the focused tab.
Panels stay mounted so their contents keep their state when switching tabs.
Use `sharedPanel` when the same content remains visible across selections.
The single panel keeps its DOM state and takes its accessible name from
the active tab.

The 2 px track inset also sets the gap between tabs. Tab padding on each
side is 12 px in XS, 16 px in S, and 24 px in M and L, with room to shrink
in narrow Fill layouts.

The active surface uses Shadow/Elevation S. On pointer activation it moves
and resizes over 160 ms to match the new tab. Keyboard activation and
reduced motion update the position immediately.

Drag the selected tab horizontally to move its highlight with the pointer.
The highlight interpolates between enabled tab widths and matches each tab
at its center before release. At either end of the track, the outer edge
holds at the track inset while the highlight compresses by up to 16%.
Releasing selects the enabled tab nearest the drag center. Cancellation
returns the highlight to the selected tab. Capture the pointer as soon as the
selected tab is pressed. Initially, allow a vertical swipe to scroll. Claim
horizontal dragging after 4 px of dominant X movement, then ignore Y until
release. `touch-action: pan-y pinch-zoom` and the shared local touch listener
preserve scrolling before drag intent and prevent it after a drag is claimed.
Buttons inherit the track policy; decorative content uses `pointer-events: none`.
Unselected tabs retain native taps. Pinch zoom remains available. Dragging the
selected tab moves the highlight in both Hug and Fill layouts.

On enabled, unselected tabs, the label and marker fade to 80% opacity
on hover and on press. The fade takes 100 ms and is instant with
reduced motion.

In Dark mode, the active surface mixes the Floating color with 20% primary
content color so the selected tab stands out from the track.

Tab labels are not selectable, including in Safari. Text inside tab panels
can still be selected and copied.

Run `scripts/check-drag-controls.mjs` with `CHROMIUM_BIN` and a Storybook base
URL to verify off-surface touch drags, retained selection, native clicks,
and page scrolling outside drag surfaces. Repeat gestures on physical iPhone Safari.
