# Menu

## Usage contract

Use Menu for a group of commands opened from a trigger. Use
[Select](select.md) to choose a single form value, or
[Tooltip](tooltip.md) to reveal information anchored to a button.

```tsx
<MenuRoot>
  <MenuTrigger>Project actions</MenuTrigger>
  <MenuPopup>
    <MenuItem label="Rename project" onClick={renameProject} />
    <MenuItem label="Duplicate project" onClick={duplicateProject} />
  </MenuPopup>
</MenuRoot>
```

- Give the trigger an accessible name and provide an `onClick` handler
  for each command. Use `MenuTrigger render={...}` with an existing button
  or compose it through a [ListItem](list-item.md) row's `renderAction`.
- Use `MenuPopup` for keyboard navigation, dismissal, and focus restoration.
  Use `MenuSeparator` between groups. Shortcut text is presentational.
- For a horizontal toolbar, use `orientation="horizontal"` on `MenuRoot`,
  `horizontal` on `MenuPopup`, and `MenuToolbar` for the commands.

[React API](../../src/components/Menu/Menu.tsx) ·
[Storybook examples](../../src/components/Menu/Menu.stories.tsx)

## Design and implementation

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=352-29131)

Menu sizes to its contents and shrinks to the available width when needed.
It always uses the dark theme, including Layer/Island, Radius/XL, and
Shadow/Elevation L. Primary labels use
Body M Emphasis in both layouts.
Text selection is disabled across the menu surface in both layouts.

Compose it with MenuItem and MenuSeparator. MenuItem uses [ListItem](list-item.md)
with Default text density, 8 px of padding above and below, and a 12 px inline inset. It accepts
a label, optional secondary text, and either a leading icon or a 40 px Avatar. Use either a shortcut in the end
column or a chevron shifted 8 px toward the inline end. Add `shortcutIcon` when
the end text needs a supporting icon. When a menu has leading assets, rows with
or without an icon reserve 24 px for the icon and 12 px for the gap. An avatar
row uses its own 40 px lead and the same 12 px gap. MenuSeparator uses
[Separator](separator.md) across the full width of the menu, centered in an 8 px band between groups.
Adjacent items within a group have a 4 px gap.
Menu applies 50% opacity to the separator.

Pass `indicator` to show a Badge marker next to the label. Its accessible label
also describes the popup action.

Pass `onClick` to make an item a button. Vertical menu items and Toolbar
actions use Bg Active/Neutral Secondary at Radius/L on pointer hover and
visible keyboard focus. Pressing either action dims it to 80% opacity
with the same bounds. Opacity returns over 160 ms after release or
cancellation, or immediately with reduced motion.

The Menu story previews the surface in both themes. Shortcut text and
chevrons are presentational in the demo.

Use MenuRoot, MenuTrigger, and MenuPopup for an anchored popup. The trigger
can render an existing control or use its native button with text or a
decorative child. For a ListItem trigger, wrap its action button with
MenuTrigger through `renderAction`.

Vertical menus prefer opening below the trigger. Horizontal Toolbars prefer
opening above it and flip below when there is insufficient space above.
Align the popup and trigger at the inline-start edge (left in LTR). When
that alignment would overflow, try their inline-end edges (right in LTR).
When neither alignment fits, the popup shifts within the viewport.
Long menus scroll inside the surface so the outer shadow stays visible.
Both layouts use the [shared floating panel transition](../../DESIGN.md#interaction).
The motion follows the resolved side and scales around the anchor.
For Input suggestions, render the same Menu and MenuItem through the
combobox popup and option render slots. The suggestions fade and scale
from the anchor over 160 ms, with immediate changes in reduced-motion mode.
Base UI handles keyboard navigation, dismissal, and focus restoration.
The Menu story cycles through examples on each open.

The [horizontal example in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=351-27740)
is named Toolbar. For the popup, set `orientation="horizontal"` on MenuRoot
and compose a horizontal MenuPopup with MenuToolbar. Actions and the ellipsis
use 40 px tall tertiary buttons with Button M typography. Labels stay on one
line. Labeled actions use 16 px of inline
padding. Actions with a leading icon use the standard 20 px Button M icon
and 12 px of start padding. All actions use Radius/L and
Bg Active/Neutral Secondary for their highlight. The trailing ellipsis opens a vertical submenu with
secondary actions and any actions that do not fit in the horizontal row.
It opens above the Toolbar when space allows and flips below when needed.
Its inline-end edge aligns with the Toolbar surface's outer edge.
Left and Right move focus between actions.

Horizontal actions keep a 4 px gap between their edges during a press.

On labeled horizontal actions, the indicator sits immediately after the label.
