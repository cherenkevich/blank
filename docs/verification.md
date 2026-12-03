# Verification

- [CSS or component behavior](#match-the-check-to-the-change)
- [Input layout, focus, Clear, or tags](components/Input.md#verification)
- [Shared tokens and rendered styles](#check-the-result-where-it-appears)
- [Horizontal gestures](#check-horizontal-gestures)
- [Storybook examples and documentation](#maintain-and-review-storybook-examples)
- [Primitives editor](#check-the-primitives-editor) and [Themes editor](#check-the-themes-editor)
- [What to report](#report-what-you-verified)

## Match the check to the change

For a routine CSS tweak, run one focused local browser check. When behavior changes, exercise the affected interaction and follow the component's regression checks locally. For Input changes to layout, focus, Clear, or tags, run the [Input regression checks](components/Input.md#verification) locally before deployment. For trailing accessory changes, include tag and focus checks. Check production only on request.

## Check the result where it appears

When a token changes, check the components that use it in the affected light and dark modes, interaction states, and viewport widths. Review the rendered result in Storybook or on the affected screen.

If the rendered value differs from the expected token, trace the winning declaration through variable references, inheritance, and local overrides. Check the element's active mode and state. For a popup, check the portal container's variable scope.

## Report what you verified

Report type checks, interaction checks, and visual review separately. State which scenarios, modes, and browsers you checked. Record verification on a physical iPhone in Safari as a separate result.

## Check horizontal gestures

Use Node 24 and a local Chromium or Chrome executable with Storybook running.

```sh
CHROMIUM_BIN=/path/to/chromium node scripts/check-drag-controls.mjs http://localhost:6006/
```

Pass the production Storybook base URL to check a release. In Segments and Toggle, check native taps, dragging off the surface, reversal and cancellation, and vertical scrolling starting on the control or outside it. Verify that a claimed horizontal drag survives vertical drift and that a canceled drag retains the prior selection. Repeat the touch scenarios in Safari on a physical iPhone. Use the [Slider checks](components/Slider.md#verification) for the range control and the [Drawer checks](components/Drawer.md#verification) for vertical sheet gestures.

## Maintain and review Storybook examples

Use Storybook's web rendering to verify Blank. Use Graphical and Figma as design references and check the current source and tokens when examples differ. Review the rendered examples in both modes, with keyboard and touch checked separately.

Keep one demo story per component. Match its display name to the last title segment and use spaces between words in display names and PascalCase in React. Preserve the story export and published ID when changing display labels. Store shared demo media in `src/storybook/assets/` and keep example props and copy beside the story. The shared demo Heading and examples use a centered column capped at 512 px with `--blank-spacing-24` side insets unless the examples supply their own. The Blank landing page has one centered heading.

Run `npm run docs:check` when editing the catalog or specs. After publication, check the index and open the catalog and affected specifications through their Storybook links. When changing documentation navigation, open a specification directly at a heading anchor. Change only the fragment to a second heading and use browser Back and Forward. Verify each heading scrolls into view without reloading the preview during those fragment changes.

## Check the Primitives editor

- Verify the lower controls stay centered and cap at 512 px in settings,
  the color editor, and confirmations. At narrow widths, check that the
  controls fit between the panel's side insets.

- Check that all palette rows fill the space above the dock at short and
  tall viewport sizes. Open the neutral editor and check the rows resize
  to account for the taller dock.

- With a clean draft, check that Apply is disabled. Save a change and
  check that Reset and Primary Apply appear side by side. Reset restores
  the latest published recipe. Apply opens Cancel and Publish. Cancel
  keeps the draft. Publish updates `src/tokens/primitives.css` in local
  Storybook. In deployed Storybook, Publish opens the four-digit PIN field
  in a browser without a valid publication cookie.
  Verify that the field opens without focus and accepts click and keyboard
  focus. Check that the caret blinks in the next empty cell, stays steady
  with reduced motion, and disappears on blur. Escape returns to confirmation
  with the draft intact. Check that
  an incorrect PIN allows a retry, and a correct PIN updates the revision
  and stylesheet. Reload and verify the same browser can publish from either
  editor without reentering the PIN. A fresh browser should ask for it.
  Check that both stylesheets emit `oklch()` and that converting a published
  shade back to 8-bit sRGB returns its export HEX.
- Open and leave both confirmations by pointer. The dock transition
  should match the editor transition. Check that Escape preserves the draft
  and opening or closing a confirmation leaves focus to the browser.
- Open and save an existing scale by pointer, then reopen and cancel.
  Confirm that only the dock animates. Repeat with Enter and Escape and
  check that the swap is immediate. Save or Cancel must not focus a swatch
  or the Add color button.

- Compare adjacent OKLab distances around the base in the default green and
  blue scales. In particular, compare 500 → 600 and 600 → 700 in Display P3
  and after decoding the exported sRGB hex values.
- Compare the 800 → 900 and 900 → 950 differences after exporting to sRGB.
- Confirm that the eleven shade names and the exact brand and custom sRGB
  seeds survive generation. Include light and dark seeds that land at the
  endpoints. Check that lightness decreases across each scale.
- Open Storybook → Blank → Tools → Primitives and inspect neighboring swatches in
  the green, yellow, and brand scales. With the default recipe, check
  for dots at green 600, yellow 400, and brand 600.
- Verify the inherited blue scale shows a colored center in its white dot.
  Open brand and neutral by mouse and keyboard. Check that the base dot
  moves to the correct shade after Save.
- Change neutral tint and the base color of an existing scale. Check the
  swatches update before Save, Cancel restores the saved colors, and Save
  keeps the previewed colors. Inspect the rounded native color control in
  the brand editor. The picker matches the size S icon button's full radius
  and corner smoothing. The gap beside it uses the same 12 px as the
  action row.
- Open an inherited scale to check the back arrow, lock, trash, and
  Save. Verify that existing system and custom scale names are disabled.
  Open the plus button to check the back arrow, editable name, and Add scale.
- Open the trash confirmation and check that only Back and Remove scale
  appear. Back and Escape restore the editor draft without focusing the trash.
- Select a multi-color harmony and verify that derived names are disabled
  and have no trash action. Check that an old deletion does not hide a
  derived scale. Change Angle with a locked derived color, then unlock it
  and verify it recalculates. Lock an inherited system scale and verify
  it reverts to its own base, then unlock it to restore inheritance.
  Check the swatches update immediately and the lock persists after Escape.

## Check the Themes editor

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

- Verify every role in [the role catalog](../src/tools/themes/color-roles.json) appears once in each supported mode, with one `black` and one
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
