# Menu

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=352-29131)

Menu sizes to its contents and shrinks to the available width when needed.
It uses Layer/Island, Radius/XL, and Shadow/Elevation M.

Compose it with Menu Item and Menu Separator. Menu Item uses [List Item](list-item.md)
with Default text density, the existing vertical row padding, and a 16 px inline inset. It accepts
a label, optional secondary text, and either a leading icon or a 40 px Avatar. Use either a shortcut in the end
column or a chevron shifted 8 px toward the inline end. The widest leading asset sets the leading column width for all rows in the menu. Menu Separator uses
[Separator](separator.md) across the full width of the menu, centered in an 8 px band between groups.
Menu applies 50% opacity to the separator.

Pass `onClick` to make an item a button. Pressing it shows the Figma
Bg Active/Action Secondary fill at Radius/L. The fill appears immediately
and fades out over 160 ms after release or cancellation. With reduced motion,
it disappears immediately.

The Variants story previews the surface in both themes. Shortcut text and
chevrons are presentational in the demo.

Use MenuRoot, MenuTrigger, and MenuPopup for an anchored popup. The trigger
can render an existing control or use its native button with text or a
decorative child. For a List Item trigger, wrap its action button with
MenuTrigger through `renderAction`.

The popup prefers below the trigger and flips or shifts to fit the viewport.
Long menus can scroll inside the available space. The popup fades and scales
from the anchor over 160 ms, with immediate changes in reduced-motion mode.
Base UI handles keyboard navigation, dismissal, and focus restoration.
The Variants story cycles through examples on each open.
