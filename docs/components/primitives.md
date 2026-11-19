# Primitives

The first column is 112 px wide, or 98 px below 560 px, with a continuous
Elevation L shadow along its edge. Scale names align to the top with 8 px
block and 12 px inline padding. Wrap names at existing hyphens and break long
unbroken segments as needed. Show the secondary `From …` label on the next
line with the same inset and no gap when a scale inherits a brand color
or all its swatches exactly match a brand scale. Use the source scale's
current display name.

The shade cells split all remaining width equally at every viewport size.
They display only color, with accessible shade labels and no visible column
headers. Keep the color area at least 61 px tall and fill taller rows when
scale names wrap. Use 1 px static white dividers between swatch rows.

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
