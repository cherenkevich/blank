# Menu

## Purpose and when to use

Open a group of commands from a trigger. Use a vertical menu for a list of commands and a horizontal Toolbar for quick actions with a More options submenu.

## When to choose an alternative

Use [Select](Select.md) to choose one form value, [Tooltip](Tooltip.md) for contextual information anchored to a button, and [Drawer](Drawer.md) for a modal task. For searchable suggestions, compose the Menu surface with [Input](Input.md) and a combobox primitive that owns selection.

## Public API and composition

```tsx
<MenuRoot>
  <MenuTrigger>Project actions</MenuTrigger>
  <MenuPopup>
    <MenuItem label="Rename project" onClick={renameProject} />
    <MenuItem label="Duplicate project" onClick={duplicateProject} />
  </MenuPopup>
</MenuRoot>
```

- Use `MenuTrigger render={...}` with an existing button, or compose the trigger with a [ListItem](ListItem.md) through its `renderAction`.
- Give each command a label and handler. A MenuItem accepts secondary text, an icon or avatar, and an optional Badge marker. Choose either a shortcut with an optional icon or a chevron. Use `MenuSeparator` between groups.
- For Toolbar, set `orientation="horizontal"` on MenuRoot and `horizontal` on MenuPopup. Pass `actions` and `more` to MenuToolbar. Actions that do not fit join the secondary actions in More options.
- Use the `Menu` surface and `MenuItem` render slots for a combobox. The combobox owns focus, filtering, selection, and dismissal.

## Anatomy

Base UI supplies the root, trigger, portal, positioner, and popup. The vertical surface contains a scrollport, ListItem-based commands, and optional separators. The horizontal surface contains tertiary Buttons and an ellipsis that opens a vertical submenu.

## Layout and geometry

Set `positionMethod="fixed"` on MenuPopup to keep the popup out of document scroll bounds when the viewport changes during dismissal.

Menus size to their content within the available space. Vertical menus prefer below the trigger. Toolbar prefers above. Both prefer inline-start alignment, flip side or alignment to fit, and shift within the viewport when necessary. The More options submenu aligns its inline end with the Toolbar surface and prefers the top side. Long vertical menus scroll within the surface.

Vertical items use Default ListItem density, `--blank-spacing-8` block padding, and `--blank-spacing-12` inline padding. In menus with leading assets, reserve an icon-width column plus its gap for rows without an asset. An Avatar XL uses its own width. Neighboring items use `--blank-spacing-4` gaps. Group separators center a standalone line in an `--blank-spacing-8` band.

Toolbar uses `--blank-spacing-40` for action height and keeps labels on one line. Labeled actions use `--blank-spacing-16` inline padding, with `--blank-spacing-12` at the start when there is a leading icon. An inline indicator follows the label. The Toolbar measures the available width while reserving space for More options.

## States and behavior

- Base UI owns keyboard navigation, dismissal, and focus restoration. Left and Right move between Toolbar actions. The ellipsis opens the submenu on activation.
- Hover and keyboard focus share the active neutral highlight. Press uses `--blank-opacity-80` within the same bounds. Reduced motion makes the opacity return immediate. Forced colors show a system fill on keyboard-focused commands and Toolbar actions.
- Anchored popups use the shared floating-panel transition, with movement based on the resolved side and scaling from the anchor. Combobox suggestions keep focus in Input while the active option changes.

## Token assignments

The horizontal action uses Auto by default (10 px at 40 px). For nonzero Auto radii, the horizontal surface adds the 4 px inset to the action radius so the corners stay concentric. Full rounds both ends of the Toolbar and its actions. Vertical items retain their inset radius. See [component radii](../foundations.md#component-radii) for the theme setting and checks.

| Part | Assignment |
| --- | --- |
| Menu surface | Dark content, Floating background from the surrounding theme, Content Primary, Radius XL for vertical menus, and Elevation L. |
| Command label | Body M Emphasis. |
| Command highlight | Bg Active Neutral Tertiary and Radius L. |
| Group divider | Full-width Separator at `--blank-opacity-50`. |

## Accessibility

Give the trigger an accessible name and name icon-only actions. MenuItem forwards an indicator's label as the popup action's description. Shortcut text and chevrons are visual cues. Preserve native activation and the primitive's focus behavior when supplying a custom trigger.

## Verification

Check square corners on both actions and the Toolbar at 0% Auto. Check the horizontal Toolbar in Auto and Full. The outer corner and first highlighted action should share a center. Verify the vertical submenu keeps Radius XL.

Review the [Menu story](../../src/components/Menu/Menu.stories.tsx) on Light and Dark pages. Check command names and descriptions, keyboard navigation, Escape, focus return, hover and press, reduced motion, and forced colors. At narrow widths, check alignment and side flips, vertical scrolling, and which Toolbar actions move into More options. For suggestions, verify that arrow keys move the active option while focus remains in Input.

[React implementation](../../src/components/Menu/Menu.tsx) · [Styles](../../src/components/Menu/Menu.css) · [Shared verification guide](../verification.md)
