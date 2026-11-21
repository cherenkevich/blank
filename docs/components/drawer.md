# Drawer

## Usage contract

Use [Drawer](../../src/components/Drawer/Drawer.tsx) for a modal bottom sheet
backed by [Vaul](https://github.com/emilkowalski/vaul). Give the trigger a
label and the dialog a title. Supply `description` when assistive technology
should announce a summary on open.

Pass an expanded [PageHeader](page-header.md) as `header` and place
the content in `children`. Drawer adds 8 px above the supplied header
and sets PageHeader titles to Heading M.
An optional `footer` receives a close callback
for a Button or [ButtonStack](button-stack.md). The sheet and its footer
share the page surface. Long content scrolls together with the header,
and the footer stays in view. Drawer draws an upward-only shadow above
the footer whenever the body has scrollable overflow.
The grip overlays the top of the scrollable body, moves with its content,
and passes pointer events through. The content owns its insets, including safe-area insets
when the host viewport extends behind system UI. Use `data-vaul-no-drag` on
interactive header controls that should own their pointer gestures.

The [Storybook examples](../../src/components/Drawer/Drawer.stories.tsx)
include a message with OK, a short list, and a long city list with Apply
and Cancel.

## Verification

- Open each example and check the dialog name and initial focus. Dismiss with
  the action, Escape, or the backdrop and check focus returns to the trigger.
- Check that Message and both list examples use Heading M, with
  4 px between the title and description.
- Check that short content fits without scrolling. Scroll the long list to
  the end and check the header and grip leave the viewport while ButtonStack
  stays in place. Start a scroll over the header and check the first and last rows.
- In both themes, check that the sheet uses Layer Page. Verify the upward
  footer shadow appears only with overflow and never beneath the buttons
  while pulling upward. Resize the viewport to add and remove overflow.
- In the expanded short list, check that the supplied header starts
  8 px below the top edge and shares the page surface. Check the grip is 10 px from the top
  and content under it can still receive pointer events.
- Toggle a city and cancel. Reopen to check that the draft was discarded.
  Repeat with Apply and confirm that the selection is retained.
- Pull directly up from the handle, title, and empty header space. Release
  and check the sheet returns to its open position. Start another upward
  pull, then reverse downward and dismiss in the same gesture.
- Check the surface and handle in both themes. Repeat gesture and viewport
  checks in Safari on a physical iPhone.
