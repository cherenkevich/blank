# Primitives

The chromatic generator assigns the exact base to the closest shared OKLCH
lightness target. It offsets the neighboring targets around the base and
samples chroma and hue from the smoothed family profile. Sampled colors
are mapped to the preview gamut and to sRGB for HEX export. A centered
white dot identifies the base and its swatch opens the editor. The button name
includes the scale, shade, and base HEX. Inherited scales include the
source name and a colored center sampled from the source base. The neutral
500 swatch opens the neutral editor, where Save commits the tint.
Changing the base color or neutral tint previews the recalculated palette
while the editor is open. Cancel restores the saved colors.
Editing or adding a scale replaces the palette controls in the bottom
panel. Pointer-triggered swaps move the outgoing panel down while the
incoming panel rises into place. The palette stays still. Keyboard and
reduced-motion changes are immediate. Compact icon buttons precede the primary action, which fills the
remaining width. The trash button opens a confirmation with Back and Remove
scale. Back or Escape returns to the editor with its draft intact.
Existing scale names use the disabled Input style. Add scale allows editing
the suggested name.
Only system and custom scales can be removed. For system and custom
scales, unlocking allows inheritance from the closest eligible brand
color. Locking uses the scale's own base. For derived brand scales, locking
pins the base and unlocking uses the current Harmony and Angle. A manual
base edit closes the lock in the draft. Clicking the lock applies it
immediately, while Save commits the form fields.

## Regression checks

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
  cyan scales. In particular, compare 500 → 600 and 600 → 700 in Display P3
  and after decoding the exported sRGB hex values.
- Compare the 800 → 900 and 900 → 950 differences after exporting to sRGB.
- Confirm that the eleven shade names and the exact brand and custom sRGB
  seeds survive generation. Include light and dark seeds that land at the
  endpoints. Check that lightness decreases across each scale.
- Open Storybook → Blank → Tools → Primitives and inspect neighboring swatches in
  the green, cyan, yellow, and brand scales. With the default recipe, check
  for dots at green 600, cyan 500, yellow 400, and brand 600.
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
