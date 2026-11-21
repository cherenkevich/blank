# Drawer

## Usage contract

Use [Drawer](../../src/components/Drawer/Drawer.tsx) for a modal bottom sheet
backed by [Vaul](https://github.com/emilkowalski/vaul). Give the trigger a
label and the dialog a title. Supply `description` when assistive technology
should announce a summary on open.

Pass an expanded [PageHeader](page-header.md) with `as="h2"` and `size="s"`
as `header` and place the content in `children`. Pass a render function when the body needs
the close callback, for example after submitting a form.
Protected forms focus the dialog itself on open so an untouched form can
be dismissed immediately. Use `autoFocus` to override the default focus
target. The header provides its own insets.
An optional `footer` receives a close callback
for a Button or [ButtonGroup](button-group.md). The sheet and its footer
share the Floating surface used by a bottom-pinned ButtonGroup. Islands
inside the sheet use the floating island color. Long content scrolls
together with the header,
and the footer stays in view. Drawer draws an upward-only shadow above
the footer whenever the body has scrollable overflow.
The grip sits above the shell for both the main sheet and the confirmation.
Drag it to move the sheet. It stays visible as the body scrolls.
An upward pull reveals more of a long body while space is available.
A fixed footer stays at the bottom while the body expands.
The content owns its insets, including safe-area insets
when the host viewport extends behind system UI. Use `data-vaul-no-drag` on
interactive header controls that should own their pointer gestures.
For a child sheet that opens from an existing Drawer, render a Drawer
with `nested` inside the parent. Pass a render function to `header` when
a header button needs `requestClose`, such as a Back action.

Pass `formProtection` for an editable form. Supply an `isDirty` callback
that compares the current draft with the last saved values.
Use the second render callback, `requestClose`,
for Cancel. Call the first callback, `close`, after saving successfully.
A focused form field blocks swipe, Escape, and backdrop dismissal when there
are no changes. With unsaved changes, those gestures and Cancel open a
confirmation Drawer above the form. Back returns focus to the form and
preserves the draft. Don’t save closes both drawers. Save through the form’s
existing submit flow.

The [Storybook examples](../../src/components/Drawer/Drawer.stories.tsx)
include a message with OK, a short list, a long city list with Apply
and Cancel, a nested delivery address sheet with a Back button, and an Edit profile form with Segments for record grouping,
record display, and email notifications. Each segment group has an
accessible name. Save changes and Cancel use a
ButtonGroup below the fields in the scrollable body, with no shadow.

## Verification

- Open each example and check the dialog name and initial focus. Dismiss with
  the action, Escape, or the backdrop after clearing form focus and check
  focus returns to the trigger.
- Open Nested drawer, then View delivery address. Press Back in the second
  header and check that the first sheet returns to its original size and
  position without another tap. Check that focus returns to View delivery
  address. Repeat with Escape and a downward swipe.
- Check that Message and both list examples render an `h2` with Heading S
  and a 4 px gap before the description.
- Check that short content fits without scrolling. Scroll the long list to
  the end and check the header leaves the viewport while the grip and
  ButtonGroup stay in place. Pull down from the grip with the list still
  scrolled. Start a scroll over the header and check the first and last rows.
- In both themes, check that the sheet and footer match the bottom-pinned ButtonGroup surface
  (Floating). Check that a filled region inside the sheet uses Island Floating.
  Verify the upward
  footer shadow appears only with overflow and never beneath the buttons
  while pulling upward. Resize the viewport to add and remove overflow.
- In the expanded short list, check that the supplied header starts
  at the panel’s top edge, with 20 px of vertical and 24 px of horizontal
  padding in PageHeader. Check the grip is
  centered 8 px above the sheet edge and moves with the shell when dragged.
- Open Long list and check focus starts on the dialog. Swipe down from the
  grip immediately and check that the untouched drawer closes.
- Toggle a city, press Cancel, then choose Don’t save. Reopen to check the
  draft was discarded. Repeat with Back, then Apply, and check the selection
  is retained.
- In Edit profile, check that focus starts on the dialog and that the
  form actions scroll with the fields. Try saving an invalid email, then correct it and save
  with Enter. Reopen to check the saved value.
- Focus a clean field and try Escape, backdrop press, and a downward swipe
  from the header. Check that the drawer remains open and focus stays put.
  Edit a field or change a collection preference and repeat. Check that
  Back, Escape, and the confirmation backdrop preserve the draft. Check that
  Back uses Secondary and Don’t save uses Danger. Verify that Don’t save
  returns focus to the trigger and discards the draft.
- Pull directly up from the handle, title, and empty header space
  on Edit profile and Long list. While holding, verify the body reveals
  more content and the Long list footer stays at the bottom. Release
  and check the sheet returns to its open position. Start another upward
  pull, then reverse downward and dismiss in the same gesture.
- Check the surface and handle in both themes. Repeat gesture and viewport
  checks in Safari on a physical iPhone.
