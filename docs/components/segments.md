# Segments

Segments switches between related panels. Each item has a unique value, a
visible text label, and a panel. An item can also show a trailing Indicator. Give the indicator a label when it conveys
information that the tab text does not include.

The default size is M. The [Figma component](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn?node-id=232-4080)
sets the group heights for XS, S, M, and L to 32, 40, 48, and 56 px respectively.

In size L, an item can include a `subline` below its label. It uses
Body XS Compact Regular and the secondary content color. The indicator
stays beside the main label. The track remains 56 px high, and each line
truncates independently in Fill layouts.

The group size sets the size for text and dot Indicators. XS uses 6 px.
S uses 18 px for text and 16 px for dots, and M and L use 20 px.
Pass the indicator content and tone on each
item. A Hidden Indicator defaults to 6 px. Choose `size: 'xs-large'`
for a 12 px dot. In XS,
numeric values also render as dots and retain their accessible labels.
The indicator is optional in every size and is hidden on disabled tabs.

Hug is the default layout. It sizes each tab to its content. Fill divides
the available width equally and truncates labels and sublines with an
ellipsis when space is limited. A Hug track scrolls horizontally when its tabs
outgrow the available width. Arrow keys, Home, and End reveal the focused
tab. Changing the selection reveals the selected tab. In forced colors the
selected tab has a system Highlight border, with a separate focus outline.

Use `iconOnly` for a Hug group of square tabs in any size. Each item takes
an `icon` and a `label` for its accessible name. The icon slots are 16, 18,
20, and 24 px in XS, S, M, and L. Icon-only tabs use the same focus,
selection, and panel behavior as text tabs.

The selected tab is the entry point for keyboard navigation. Left and right
arrows move focus and wrap around, skipping disabled tabs. Home and End move
to the first and last enabled tab. Enter and Space open the focused tab.
Panels stay mounted so their contents keep their state when switching tabs.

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
returns the highlight to the selected tab. Vertical touch scrolling remains
available outside the track. An overflowing Hug track uses native touch
scrolling across the entire row, including the selected tab.

On enabled, unselected tabs, the label and Indicator fade to 80% opacity
on hover and on press. The fade takes 100 ms and is instant with
reduced motion.

In Dark mode, the active surface mixes the island color with 20% primary
content color so the selected tab stands out from the track.

Tab labels are not selectable, including in Safari. Text inside tab panels
can still be selected and copied.
