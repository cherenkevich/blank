# Menu

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=352-29131)

Menu sizes to its contents and shrinks to the available width when needed.
It uses Layer/Island, Radius/XL, and Shadow/Elevation M. Primary labels use
Body M Emphasis in both layouts.

Compose it with Menu Item and Menu Separator. Menu Item uses [List Item](list-item.md)
with Default text density, the existing vertical row padding, and a 16 px inline inset. It accepts
a label, optional secondary text, and either a leading icon or a 40 px Avatar. Use either a shortcut in the end
column or a chevron shifted 8 px toward the inline end. The widest leading
asset sets the first List Item grid column for all rows, including rows
without a leading asset. Menu Separator uses
[Separator](separator.md) across the full width of the menu, centered in an 8 px band between groups.
Adjacent items within a group have a 4 px gap.
Menu applies 50% opacity to the separator.

Pass `indicator` to show a Badge marker next to the label. Its accessible label
also describes the popup action.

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

The [horizontal example in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=351-27740)
is named Toolbar. For the popup, set `orientation="horizontal"` on MenuRoot
and compose a horizontal MenuPopup with MenuToolbar. Actions use size M tertiary buttons
and keep their labels on one line. Actions with a leading icon use the standard
20 px Button M icon and 16 px start padding. All actions use Radius/L for
their press highlight. The trailing ellipsis opens a vertical submenu with secondary actions and
any actions that do not fit in the horizontal row. Left and Right move focus between actions.

Horizontal actions keep a 4 px gap between their edges during a press.

On labeled horizontal actions, the indicator sits immediately after the label.
