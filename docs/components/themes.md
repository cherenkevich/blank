# Themes

Open Storybook → Blank → Tools → Themes. It groups the color roles
from the Themes collection. ListItem and SectionHeader span the panel
with their default internal insets. The Light Theme and
Dark Theme tabs sit above the component previews in the bottom dock.
The previews form one horizontally scrollable row above the actions,
with a hidden scrollbar, 12 px gaps and side insets, and 12 px top padding.
Components are vertically centered. The Inputs use fixed 160 px slots.
Island and Slider use fixed 200 px slots. Each component fills its slot.
The Input group includes a disabled field. The row shows unchecked, checked,
invalid checked, invalid unchecked, and disabled checked Checkboxes before
the two size M Toggles. The disabled Toggle is off. The red sample uses the Attention
compact-label Badge.
Both Segments groups use the editor's Light Floating color even when the
surrounding Storybook is Dark. The Tabs preview has no outer side insets.
Menu and Toast use the Dark draft in both modes, matching their production
surfaces. Each mode has its own draft. Switching changes the theme and
values on the same list.
The list scroll, open picker, and its horizontal scroll position stay
in place.
Each row uses Body S. The final segment of the token path appears on the
left in Content Primary, and the current primitive appears on the
right in Content Secondary. If it has reduced opacity, its percentage
appears before the primitive, separated by a middle dot. The button
keeps the full path as its accessible name and the current value as its
description. Long labels truncate on narrow screens to keep rows compact. A solid 16 px Badge dot in the leading slot previews the color directly against
the row surface. Row separators start at the text column and end at the row’s
trailing inset. Open rows and the final row of each group have no separator. Open a row to swipe
through the color primitives. The palette follows the active, published Primitives
ramps in order: brand, neutral, and color ramps. Base black and white
follow the ramps as standalone choices. The swatch strip opens with the current
scale centered and the horizontal scrollbar hidden. It snaps to each
scale’s center. The track reserves 24 px on each side and divides the
remaining width by eleven to size square swatches. Shades in each scale touch, with Radius M and superellipse on the
outer corners. Swatches show opaque primitive colors. A 12 px gap separates scales. The selected swatch has a
2 px Red 500 frame extending 2 px beyond its edges. The frame uses the shared
superellipse and a 12 px outer radius at the ends of a scale, matching
the swatch’s 10 px radius at the inner edge. The other frame corners use
Radius XXS (4 px). After selecting another shade,
the shade present when the picker opened keeps a Red 500 frame at 50% opacity.
Pointer selections within a ramp slide the full frame horizontally over
160 ms. A new selection during the slide starts at the frame’s current
position. Keyboard selections, moves between ramps, and reduced-motion
selections update immediately. Each mode tracks its own starting shade. Reopening, Reset, and Publish
refresh the starting shade. Pressed swatches use 90% opacity. The slider sits 12 px below the swatches. Adjust opacity from 0% to 100% in 1%
steps with the Slider under the swatches, inset 24 px on each side. Selecting a swatch leaves the picker open and preserves the role's current
opacity. Opening a row closes the previous picker. Activating the open row
closes it. Pointer activation expands it
in 160 ms and collapses it in 100 ms. Keyboard and reduced-motion toggles
are immediate. Check that the opacity slider remains visible after opening
a picker in Safari at a phone-sized viewport. The panel clips to its
animated bounds with `clip-path` so the swatches and slider can paint
during the reveal without an overflow container. The open picker stays open
when switching themes, resetting, or publishing.

Draft values are applied to the Themes page as they change. Any component
that uses a changed semantic color shows the new value, including row
text, dividers, and surfaces. The active mode controls the preview.
Apply opens the publication confirmation and leaves focus to the browser. In deployed Storybook, Publish
opens the four-digit PIN field in a browser without a valid publication
cookie. Escape returns to confirmation with the draft intact. The fourth digit submits the draft. A correct PIN applies
the draft to Blank and Storybook and remembers the browser for one year.
An incorrect PIN clears the field for retry. Publication feedback uses the
same top-right Toast as Primitives. Reset reloads the saved revision. Local Storybook writes the
revision and overrides to `src/tokens/themes.css`. The theme editor defines
role names, available modes, and default aliases in `color-roles.json`.
Sections appear in this order: Layers, Content, Active content, Backgrounds,
Active backgrounds, Borders, Active borders, Static content, Static background.
Static content and Static background each have their own Black and White.
When loading a revision with shared Black or White assignments, the editor
copies each shared override to both roles in that mode. Existing overrides
for individual roles take precedence.

Warning background roles use Orange in both modes. The Warning button uses
the primary roles. Secondary background roles keep their 10% opacity.

## Regression checks

- At phone and desktop widths, scroll the preview row to the Toggle. Check
  that only the preview row scrolls horizontally and the theme tabs and
  actions stay in place. Switch modes and check that the row keeps its
  position. With Storybook set to Dark, verify that both active segments
  are white in the Light editor. Check that the filled email, both Island
  labels, and the Slider label fit inside their previews. Edit a color role
  and check its preview before publishing.
- Focus and clear a filled preview Input. Check that Clear preserves focus.
  Switch modes and check that the edited value persists. Verify that the nested Segments,
  Select, Slider, Tabs, Checkbox, and Toggle can change without changing the editor mode.
  Check the five initial Checkbox states in both modes and verify the disabled example stays checked.

- Verify all 73 rows appear once in both modes, with one `black` and one
  `white` in each of Static content and Static background. Change a static
  content role and check that the corresponding background role keeps its
  value. Open a row at a narrow
  viewport. Verify that rows and section headings span the panel with their
  standard 24 px internal side insets and both tabs fit above the dock buttons.
  Check that the unbordered preview aligns with the section heading inset. Scroll through the swatches to Base white and select it.
  Reopen the row and check the Base group is centered. Swipe in both
  directions and check the track settles on the adjacent scale. Check horizontal overflow stays inside the palette and the dock remains
  visible while the list scrolls.
- In Dark Theme, inspect the rounded ends of the neutral ramp at phone width.
  Dark swatches should have no light fringe. Select the first and last swatches in turn and check
  that the selection frame meets the swatch without a light gap at the corners.
  Pick two different shades and verify the original keeps a 50% frame,
  the current shade has a full frame, and the intermediate shade clears.
  Select the original to return to one full frame. Check pointer motion
  in both directions, rapid reversal, and immediate keyboard and
  reduced-motion selection.
- Scroll halfway down the list and switch themes in both directions. Check
  the visible token keeps its vertical position and the same picker stays
  open at its existing horizontal position.
- Change a separator or text role and check that the components on the
  page update before publishing. Switch modes to check the other mode,
  then switch back and Reset to restore the published colors.
- Change a translucent Background role with the opacity slider. Check
  that the row preview updates as the slider moves and that the value
  survives a color change. Check Arrow keys, Home and End, and Escape
  from precise entry. Select a swatch and verify the picker stays open.
  Open another row and verify the previous picker closes. Activate the
  open row again and confirm both are closed.
- Set Static content → `static/content/inverted-primary` to Base white.
  Switch to the other mode and verify its value is unchanged. Check that
  Apply becomes enabled, Cancel keeps the draft, and Reset restores the
  published value. Verify the Danger button uses the saved Light or Dark
  value after publication. Primary and Warning buttons share this role.
- Reload the editor and a separate component story after publishing.
  Verify the saved value persists. Try saving a stale revision after
  publishing from another tab and verify the draft survives the conflict.
