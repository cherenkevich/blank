# Primitives

The palette table pins its scale headers to the inline start and casts one
continuous Elevation L shadow along the edge of the sticky column. The first column
is about 113 px wide, or 99 px below 560 px. Scale names align to the top
with 8 px block and 12 px inline padding. Wrap names at existing hyphens
and break long unbroken segments as needed. When a scale matches a brand
color, place its secondary `From …` label on the next line with the same
left inset and no extra gap.

On open, center the 500 column in the visible area beyond the sticky
column. Size the table to fill wide viewports and scroll it horizontally
on narrow viewports. Only set the scroll position on open.

Swatches have a minimum width of 72 px. The three lines of text and 8 px block
padding determine the height. Use 12 px inline padding.
Start L, C, and H at the top of the swatch so the first baseline aligns
with the scale name. Use 11 px text and the compact Body XS line height
across the body of the table, with tabular digits and a heavier scale name.
Use 1 px static white dividers between swatch rows. The header row and
sticky scale column have no visible dividers. Let the row grow for long
scale names and keep the shade background across its full height.
Swatches are read-only table cells.

Older saved recipes drop the retired built-in Amber scale on load. Custom
scales continue to load with their saved names and base colors.

Primitives suppresses the native tap highlight. Dim the color picker and
scale name while pressed.

Add and edit forms open above the fixed settings on the Layer surface, so
the settings keep their position. The measured panel height accounts for
the open form when reserving scroll space for the last swatch row.
Apply toasts use the standard viewport-bottom position. Opening either form
leaves focus where it was. Closing the form restores focus to the trigger.

Use 12 px outer padding and row gaps in the fixed settings. Add the bottom safe
area to the bottom padding and use at least the safe-area inset on each side.
Use three rows for the fixed settings. Put the 40 px native Brand color picker
beside Neutral tint in the first row. Put Harmony in the second row and share
it equally with Harmony angle when the selected scheme uses an angle.
Use the third row for Add color and Apply.

In the add and edit forms, put the 40 px native color picker to the left of
the scale name. A scale with no editable base color, such as Neutral, shows
the name field at full width.
