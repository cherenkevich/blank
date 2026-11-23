# Blank design system

Blank is a React and TypeScript design system. Storybook shows how its
components render and behave on the web.

## Foundations

- Load the same self-hosted Inter font in the frontend and Storybook preview.
  Preload the regular font and use a system sans-serif fallback while it
  loads. The regular font lives in `public/fonts/` for a stable preload URL.
  Declare fonts in `src/styles/fonts.css` and keep their license notices
  alongside the font files in `public/fonts/`. Keep the Square Flags
  license notice at `public/LICENSE.square-flags.md` so both builds serve it.
- Place global element styles shared by the frontend and Storybook in
  `src/styles/base.css`. Use design tokens for shared values.

- Keep three shared token collections in `src/tokens/`.
  - Primitives holds base values and scales such as palettes, font families,
    spacing, radii, and shadows.
  - Typography holds reusable typography styles such as Heading, Body, and Label.
    Use the primitive font families in those styles.
  - Themes holds semantic color roles and their assignments to primitives.
    Keep Light and Dark assignments for each role in `themes.css`.
  Keep palette generation and theme publication in the editor code.
- Use Page for the screen canvas, Floating for the shell of a Drawer or a
  floating panel, and Scrim for modal dimming. Use the contextual Island
  color for a filled region within a surface. Page is the default island
  context. A Drawer sets the floating island context for its contents.
  See the [token workflow](README.md#design-tokens).
- Use semantic color roles in components, such as
  `--blank-color-content-primary`. Themes change the role's value. The default
  is Light, and `data-theme="dark"` selects Dark.
- Publish primitive colors through Storybook Primitives and semantic color
  assignments for Light and Dark through Storybook Themes. The published
  revisions are the source of truth for colors. Keep role names and modes in
  code, store assignments as primitive references, and preserve the role's
  opacity when choosing a new color.
- Use Red, Green, Blue, Orange, and Yellow for the shared Badge and Avatar
  palette.
- Maintain typography, spacing, radii, shadows, and other non-color tokens
  in code until they have their own editors.
- Use the shared opacity tokens for component states.
- Use the shared elevation tokens in `src/tokens/primitives.css` in the
  frontend and Storybook. Elevation XXL uses wider blur at the same vertical
  offsets as XL.
- Use `corner-shape: superellipse(var(--blank-corner-smoothing))` on rounded
  elements. Radio uses a circular outline and dot so its shape distinguishes
  it from Checkbox.
  The shared value lives in `src/tokens/primitives.css`. Keep each
  `border-radius` for sizing and as the browser fallback.
- Use native CSS for corner shapes. Use standard rounded corners when CSS
  cannot reproduce the desired contour. Do not use SVG masks.
- Render Accent in uppercase wherever its tracking is applied.
- Use the shared Heading L–XS scale of 30/36, 25/32, 20/28, and 16/24 px
  (font size / line height), with letter spacing of −0.4, −0.3, −0.1, and 0 px
  respectively. In Markdown, map H1–H4 to L–XS in order.
- Use `text-wrap-style: pretty` by default. Preserve explicit no-wrap and preformatted
  whitespace settings. Textarea and Snackbar use `text-wrap-style: auto`.
- Underline text links with a 0.5 px stroke and a 0.25 em offset.
  Use 70% opacity while pressed.
- Share the generated CSS between the frontend and Storybook. Present colors
  together by palette or role. Show typography as rendered text, with token
  details available for inspection.
- Use shared OKLCH lightness targets for generated chromatic scales. Place
  the exact base color at the closest lightness step and mark it with a
  white dot without an outline. Use that swatch to open the scale editor.
  For inherited scales, center a smaller dot in the source color inside
  the white marker. Check steps in the preview and exported sRGB values.
- Publish static color primitives as CSS `oklch()`. Convert from the
  approved sRGB values with enough precision to preserve their 8-bit
  channels on round-trip.
- Group static theme roles by use in Static content and Static background.
  Keep assignments independently editable in each group.
- Center the bottom-panel controls in Primitives and Themes in a column
  up to 512 px wide. Keep the panel's side padding on narrower screens.

## Components

- Give Island Radius XXXL, shared corner smoothing, and 24 px of inline
  padding and zero block padding by default. Resolve its fill from the
  surrounding surface. Set block insets at composition time. Use 8 px at
  an edge next to a ListItem and 24 px above Tabs or Segments. Use
  edge-to-edge ListItem rows within Island.

Start with the component links in [Implementation notes](#implementation-notes).
Where a note has a usage contract, use it to choose and compose the component.
Put the user task, selection criteria, typical API usage, observable behavior,
and accessibility responsibilities at the top of the note. Keep design references,
implementation details, and regression checks below it. Run `npm run docs:check` to
verify the index, contracts, and their local links.

- Use PascalCase for React component names, such as `ListItem` and
  `FeaturedIcon`. In Storybook, show display names with spaces between words,
  such as List Item and Featured Icon. Preserve existing Storybook URLs when
  changing a display name.
- Keep the React component, its CSS, and its stories together under
  `src/components/`. Use a native HTML control where it provides the required
  semantics and keyboard behavior.
- Name informative images with text that serves the same purpose. Use empty
  alt text when a photo repeats the nearby name or serves as decoration.
- Reserve the image footprint during loading. Avatar and Image use the
  static neutral secondary background and reveal loaded images with a
  160 ms opacity fade. Reveal immediately when reduced motion is requested.
- Use S (24 px), M (40 px), L (56 px), and XL (72 px) for fixed-width images.
  Pass a numeric width in pixels when a component needs a size outside
  those presets.
- Use Payment for payment logos at their original 36 × 24 px size in the ListItem
  lead or trail. The SVG defines the logo's background and shape.
- Use Radius/XL and a configurable width-to-height ratio for full-width
  Image. Use a square when no ratio is supplied.
- Prefer CSS for styling, state feedback, and transitions that it can express.
  Use JavaScript for behavior that needs it, such as tracking a drag gesture.
- Keep the Storybook Blank landing page to a single centered h2.
- Store Storybook demo images in `src/storybook/assets/`. Keep example text
  and props next to the stories that use them.
- Keep behavior and styles reused by multiple components in
  `src/components/shared/`.
- Give each component one Storybook story whose display name matches the last
  segment of its title. Storybook then opens the page directly from the
  sidebar. Keep the story export name stable to preserve its URL. Group sizes,
  states, and representative combinations in compact matrices or sections. Use the theme
  button in the PageHeader toolbar to check both themes.
  Review the rendered examples in Storybook and verify keyboard and touch separately.
- Introduce each component demo with a PageHeader that names and describes
  the component and links back to Blank. Stack the example beneath it.
  Center the header and examples in a column capped at 512 px, including
  side insets. Align examples to the column's start. Use 24 px side insets
  unless the examples provide their own horizontal spacing. Fixed examples
  use the same centered width.

- Use ButtonGroup at the bottom of a screen. Give its large actions 24 px
  side and bottom insets, 16 px top inset, and a 12 px gap. Use one or two
  rows. A single button fills its row and two buttons split it evenly. In a
  single-row pair, put Primary at the inline end. Place an optional centered
  Body S disclaimer 12 px below the actions with 16 px below the text. Use Primary,
  Danger, or Warning for the main action and Secondary for the alternate
  action. Place an optional full-width ListItem above the actions with
  4 px on either side of the row vertically. Use Body M Emphasis for the
  row’s main primary text. Apply optional elevation to the filled stack surface.
- Use a transparent surface and an outer 1 px separator outline for the
  default Badge so labels are visually distinct from filled buttons.
- Use the 6 px XS Badge dot for compact status across components. Choose
  XS Large (12 px) explicitly where the status needs more prominence.
- Use a 12 px XS Large dot on Avatar XL and a 6 px XS dot on smaller
  avatars. Place the dot over the lower-right corner with a 1 px
  surface-colored ring and give the status a text label. On XL, extend
  the dot 2 px past the right edge and align it with the bottom edge.
  For an icon status on Avatar XL, anchor a colored XXS Badge to the
  lower-right corner, extending it 4 px past the right edge, and use a
  1 px surface-colored ring.
- Use the 16 px XXS Badge for a static icon with a 10 px glyph and an
  accessible label.
- Match other Badge marker sizes to the Segments or Tabs group size.
- Keep all Segments tabs within the available width. Truncate overflowing
  labels and sublines independently with an ellipsis.
- Use 6 px of horizontal padding on each side for label-only Badge XS
  and S text markers so their text insets match across components.
- Match Tabs typography to its size with Body S or M Emphasis. A single pill follows the active tab on
  a transparent track.
- Use the same Radius/L and shared corner smoothing for 40 px wide
  Date and Image leads. Keep the same Image width within a ListItem group
  so text and separators share an alignment across square and portrait rows.
  Use Radius/Full and shared corner smoothing for Flag,
  matching IconButton.
- Use FeaturedIcon for a filled pictogram on a circular surface with Radius/Full
  and shared corner smoothing.
- Use GhostButton size M in the ListItem trail with text and an optional
  leading icon. Disable its chevron and omit its trailing icon.
- Use a 24 px tertiary-color Icon for a standalone ListItem trail action.
  The icon owns the row's only hit area, with no added padding.
- Use a danger Icon action with the white `minus-small` glyph for a ListItem remove lead. Center its 20 px red circle in the 24 px action.
- Use 24 px Avatars in the ListItem trail to show up to three overlapping items.
  Stack later items above earlier ones. Give each item an outline and use
  an opaque background for the overflow count.
- Compose Input with Menu for searchable choices. Keep focus in Input
  while arrow keys move through the listbox. Apply a choice on Enter or touch.
- Use Select in the ListItem trail for an independent choice of value.
- When a Select has a decorative leading image, include it in the selector’s
  tap target and match its size to the chevron.
- Use a 24 px navigation chevron for ListItem row actions. Place the
  chevron slot directly after the trail when both are present.
- Give Menu rows 8 px of block padding and 12 px of inline padding.
- In a Menu with leading assets, reserve an icon-sized lead for rows with
  or without an icon. Give avatar rows a lead sized to the avatar.
- Align Menu popups to the trigger's inline-start edge when there is room.
  Use the inline-end edges when the start alignment would overflow.
  Use the dark theme on Menu surfaces. Prefer opening a horizontal Toolbar
  above its trigger and its overflow menu above the Toolbar. Align the
  overflow menu to the Toolbar's outer inline-end edge.
- ListItem supports two optional leading slots before the text. Use a
  12 px gap after each occupied slot.
- Use at most one of the top and bottom slots in a ListItem.
- Use a Badge marker in S for counts and compact labels alongside ListItem primary text.
- Use Accent with 1 px letter spacing for an eyebrow above ListItem text
  and Body S for plain text below it. Use neutral Badge L or a Badge marker in M in
  either slot. Use GhostButton size M for a bottom action, with an optional
  leading icon. Use 0 px below top slot text and 2 px below a top badge or
  indicator. Use 8 px above bottom slot text or a GhostButton and 10 px
  above a bottom badge or indicator.
- In ListItem secondary and bottom slot text, match the leading icon
  to the text color and center it on the first line.
- Use Snackbar for the shared informational surface on the Island Page layer. Apply
  elevation in the context that needs it. Toast uses the Floating layer and
  distinguishes stacked cards with a 0.5 px static white outline at 10% opacity. Use Content Tertiary for
  leading icons in Snackbar and ListItem. Place GhostButton icons after
  the action label.
  Use a 48 × 48 px Image for a square Snackbar lead thumbnail to match
  the height of a one-line title and one-line description.
  Place an optional static Badge XS 8 px after the Snackbar title, aligned
  with its first line.
  Limit horizontal Snackbar to one action. Reserve the close icon for the
  standalone upper-right button on Snackbars without actions. Use a text
  label for Dismiss in the action row. Toast keeps notifications with an action visible until
  acted on or dismissed.
- Use Notification for in-place updates with an action. Apply the tone color
  to the leading information icon and convey the meaning in the message copy.
  Match the icon glyph to the tone.
- Bring Toast in from the bottom edge of the viewport with a quick ease-out.
  Dismiss it toward the same edge and respect reduced motion.
- Use Tooltip for a click-open Snackbar anchored to a control. Choose a
  top or bottom SVG pointer at the start, center, or end of the surface.
  Use a centered pointer on the left or right side for horizontal placement.
  Use the Floating layer in the dark theme for the surface and pointer.
  Move the pointer to the opposite edge
  if the panel flips to fit the viewport.
- Place separators between list rows. Omit the separator on the last row.
  When the leading asset varies in width, align the separator to the text column.

- Use PageHeader for the primary title of a screen. Default to a native
  `h1` and choose the visual heading size independently. Place optional
  navigation and actions above the title and optional description below.
  Use a background-bearing Button for toolbar controls. Place end actions
  only when there is a start action. Keep the static Badge inline at the end
  of the title. Use Badge S (24 px) in expanded headers and a consistent
  18 px text badge in compact headers, matching the primary text marker in ListItem.
- Use compact PageHeader for a single row with centered Body M Compact
  Emphasis and optional Body S Compact in secondary color. Truncate each
  line independently. Use plain icon actions with 48 px targets. Use a
  GhostButton at the end when both its label and the title fit at the
  narrowest supported width, including in translation.
  Center an optional text badge or 6 px status dot with the compact title,
  6 px before the title. Truncate the title while keeping the badge visible.
  Match ListItem secondary text for the optional leading icon. Use 16 px
  artwork and a 4 px gap in the secondary content color.
- When a screen keeps page actions available on scroll, show the fixed
  compact PageHeader with Elevation M. Slide it in from the top and
  reverse the transition on return. Use opacity alone for reduced motion.
- Use SectionHeader to introduce a section of content. In lists, align its
  text and divider to the baseline list inset. Omit the divider when the
  content beneath already forms a distinct group. Place optional static accessories 8 px
  from the heading label and align them to the first line. Use at most one
  Icon and one full label Badge per heading. Place an optional action at the inline end,
  outside the heading element and aligned to its first line.

## Icon sizing

- Use 24 × 24 px as the base size for interface icons. Use 48 × 48 px when
  an icon serves as an illustration, such as in an empty state.
- Pair Body S text with a 16 × 16 px icon by default. Use the documented
  icon size for controls with their own sizing rules.
- Next to text, use the line height as the starting size for the icon.
  Keep the icon within that height. A 16 px text style with a 24 px line
  height pairs with a 24 px icon.
- Pair 16 px icons with 14 px type in Button XS and 12 px type in
  GhostButton XS. Both use 18 px icons in S. With Body M, use 20 px
  icons in Button and GhostButton and a 24 px chevron in Select. Select
  shares GhostButton typography across all sizes.
  Use a 2 px gap before the Select chevron and a 4 px optical offset
  toward the inline end.
- Use a 1.75 px default stroke at 24 × 24 px for stroke icons and Spinner.
  Scale the drawing and stroke together. At 16 × 16 px the default
  stroke renders at about 1.17 px.
- Choose one Spinner shape per project, either ring or petals. Apply the
  choice to standalone indicators and loading states inside controls. Blank
  uses nine neutral petals. On filled action buttons, use the button
  foreground for contrast.
- Match unchecked Radio and Checkbox outlines to the 1.75 px stroke
  and tertiary content color of adjacent 24 px icons. Use an inset shadow
  to retain the fractional width.

## Interaction

- Use Slider for a numeric setting whose whole Input-shaped surface is the track.
  Use 32/40/48/56 px surfaces for XS/S/M/L, Body S for XS and Body M for S
  through L, semantic neutral/danger colors, and tabular digits. Extend the XS and S hit areas to 48 px on
  coarse pointers with the shared touch-target class. Drag precisely;
  place marks at round values that the configured step allows, and snap
  pointer clicks to the nearest mark or selectable endpoint.
  Keep keyboard changes immediate and expose precise text editing. Respect
  reduced motion. Pointer interaction shows no focus ring; keyboard focus remains visible.
  Use a lighter neutral fill and danger-colored marks for invalid sliders.
  Keep the fill subtle at rest (40% opacity), restoring full intensity on press
  while track and text keep their opacity. Reveal ticks on pointer down at the
  same opacity as on hover. Click transitions use critical
  damping at 2× playback speed to approach the value without overshoot. Tapping
  the number adjusts the track value and does not open inline editing.
  Beyond either bound, stretch the surface toward the pointer with diminishing
  resistance while anchoring the opposite edge, then settle back without
  changing the range.

- Slider, Segments, and Toggle let a vertical swipe scroll the page even when
  it starts on the control. Claim a horizontal drag only after 4 px of dominant
  horizontal movement; then retain it through vertical drift until release.
  Use `pan-y pinch-zoom` and a local non-passive touch listener that prevents
  scrolling only after the drag is claimed. Preserve pinch zoom. In Segments,
  the button owns hit testing for decorative labels, icons, sublines, and markers.

- Compose Field with any form control. Use Body M Emphasis for its secondary-color
  inline label and Body S for supporting text, with 8 px vertical gaps. Give an optional
  gray hint icon a 16 px size and a 4 px text gap, matching ListItem secondary
  text sizing. Keep it inline so wrapped lines use the full hint width. Mark required
  labels with a danger-colored asterisk and set the native required state.
  An error replaces the hint using the danger content role. Field fills its
  container; the parent owns screen insets. Use FieldRow for equal or weighted
  columns with a 16 px gap, aligned at the top.

- In invalid Input fields, use the danger palette for neutral field content
  and preserve the opacity hierarchy of text, affixes, and icons.
  Use Neutral Focus for the focused background in both valid and invalid fields.
- Place editable text directly after a static Input prefix.
- Use the danger palette for invalid Checkbox and Radio. Use a danger outline
  on an empty indicator and a solid danger fill for selected or mixed states.
  Keep disabled controls neutral.

- Grow multiline fields with their content. Align their leading icon and Clear
  with the first line, using the insets of the matching Input size. Place the
  character count in its own row below the text with the same trailing inset
  as a static Input suffix.

- Render the publication PIN as four masked cells using the Input S height,
  radius, and surface. One accessible numeric-keyboard input handles typing
  and paste. Let the user focus the input. Show a blinking caret in the
  next empty cell while editing and a steady caret with reduced motion.
  Submit on the fourth digit and preserve the draft when Escape returns
  to confirmation.
- In the Primitives and Themes editors, let the browser manage focus when
  opening or closing dock panels and after submitting or resetting a draft.
- Give keyboard users a visible focus indicator. In the Storybook manager,
  mark the focused horizontal addon resize handle with a short centered
  indicator so focus reads as belonging to the handle.
- Use the shared touch-target class when a control needs a 48 px target on
  coarse pointers and its visible bounds must stay compact.
- Keep loading Button and IconButton available for pointer and keyboard
  activation. Use `disabled` when activation needs to be blocked.
- Use at least 16 px text in editable fields and full-width Input selects to
  avoid automatic zoom on focus in iOS Safari. Compact Select follows GhostButton typography in each size.
- Put every component `:hover` rule inside `@media (hover: hover)`. The
  query may also require `(pointer: fine)`. Keep press and keyboard focus
  feedback outside the hover query so it works with touch and keyboard input.
- Let motion communicate the change in state. Use short, interruptible
  transitions for reversible controls and remove spatial motion when
  `prefers-reduced-motion` is set.
- Transition explicit properties. Prefer transforms and opacity for movement
  and fades. In frame-driven gestures, read geometry before writing visual
  styles. Add `will-change` to the moving element only when profiling shows
  a benefit, and release the hint after the interaction.
- Use the shared floating panel transition for Tooltip and both Menu layouts.
  Keep the trigger rectangle fixed while the Button surface responds to a press.
  On pointer open, move 10 px away from the anchor and scale from 90% over
  160 ms. On dismissal, fade in place over 60 ms with linear easing.
  Keyboard activation and Escape are instant. Reduced motion uses opacity alone.
- Use the expanded PageHeader with `as="h2"` and `size="s"` in Drawer. It uses
  Heading S.
- Set the gap after Heading L, M, and S to 8 px, 6 px, and 4 px
  respectively in expanded PageHeader and Markdown. In Markdown, use
  8 px after H4–H6.
- Give every expanded PageHeader 24 px of horizontal padding and 20 px of
  vertical padding. Give its toolbar 4 px of top padding so the buttons
  sit 24 px below the top edge.
- Let Drawer drag vertically anywhere on its header. Give upward drags
  resistance at the open position. Reveal more of the scrollable body during
  the pull and keep a fixed footer at the bottom of the viewport.
  Let the contents set their own insets.
  Scroll the header with the content and keep the footer actions in view.
  Focus the dialog itself when opening a protected form. With a form field
  focused, keep a clean Drawer open on swipe, backdrop press, or Escape.
  For unsaved edits, open a second Drawer with Back (Secondary) and
  Don’t save (Danger). Keep the save action in the form.
  Give the footer an upward-only shadow when the body can scroll.
  Use Scrim for the backdrop, Floating for the sheet, and
  Radius XXXL at the top. Center the 32 × 4 px handle with Radius Full
  8 px above the sheet. Use Static Content White at 50% opacity and a
  44 × 44 px drag target above the sheet. Anchor the handle to the shell
  so it stays visible while the body scrolls.
- On Toggle and Segments drags, hold the moving surface at the track inset
  and compress it horizontally past the edge using the shared resistance curve.
- Radio, Checkbox, and Bookmark scale their visible control to 95% on press.
  Keep the label and input hit area steady. Use 100 ms to compress and
  160 ms to return, with a quick ease-out. Skip the scale for disabled
  controls and when reduced motion is requested.
- GhostButton and Select scale to 97% on pointer press. Use 100 ms to
  compress and 160 ms to return. Skip the scale with reduced motion.
- Use a subtle opacity change for press feedback on large interactive rows.
  Keep their size and position steady.
- Use Bg Active/Neutral Tertiary for hover and visible keyboard focus
  in vertical Menu and Toolbar actions. Dim pressed actions to 80% opacity.
- Disable text selection in both columns of ListItem.
- Set `-webkit-tap-highlight-color: transparent` for all interactive Blank
  surfaces, including links and native controls. Give each tappable element
  immediate visual feedback while pressed, using `:active` or its component's
  press state. Keep keyboard focus visible and provide press feedback on
  touch regardless of hover support.
- Scope selection restrictions to the interactive surface so users can
  still copy adjacent text.

## Implementation notes

- [Primitives](docs/components/primitives.md)
- [Themes](docs/components/themes.md)
- [Toggle](docs/components/toggle.md) · Turn a binary setting on or off.
- [Radio](docs/components/radio.md) · Choose one of several visible, mutually exclusive options.
- [Checkbox](docs/components/checkbox.md) · Select independent options in a form or a list.
- [Bookmark](docs/components/bookmark.md) · Save or unsave an individual item.
- [Spinner](docs/components/spinner.md) · Indicate work with no known completion percentage.
- [Counter](docs/components/counter.md) · Display a standalone number, such as a row number.
- [Avatar](docs/components/avatar.md) · Identify one person with a photo or initials.
- [Avatars](docs/components/avatars.md) · Preview a group of people in a compact stack.
- [Badge](docs/components/badge.md) · Annotate an item with a label, count, or status dot.
- [Segments](docs/components/segments.md) · Switch between views in a single segmented track.
- [Tabs](docs/components/tabs.md) · Switch between panels in a horizontally scrolling row.
- [Button](docs/components/button.md) · Run an action or submit a form with a visible label or an accessible icon-only action.
- [ButtonGroup](docs/components/button-group.md) · Arrange primary and secondary actions at the bottom of a screen.
- [GhostButton](docs/components/ghost-button.md) · Run a compact text action without a button surface.
- [Icon](docs/components/icon.md) · Add a catalog glyph or a compact standalone icon action.
- [FeaturedIcon](docs/components/featured-icon.md) · Identify a category or item with a pictogram on a circular surface.
- [Flag](docs/components/flag.md) · Show a flag from the Square Flags catalog.
- [Payment](docs/components/payment.md) · Show a payment method’s catalog logo.
- [ListItem](docs/components/list-item.md) · Display a list row with an optional row action or independent controls.
- [PageHeader](docs/components/page-header.md) · Introduce a screen with its title, navigation, and actions.
- [SectionHeader](docs/components/section-header.md) · Label a section or list group, with an optional section action.
- [Menu](docs/components/menu.md) · Open a group of commands from a trigger.
- [Image](docs/components/image.md) · Display a thumbnail or a full-width image with a reserved frame.
- [Date](docs/components/date.md) · Show a day and abbreviated month in a compact tile.
- [Island](docs/components/island.md) · Group content on a rounded, context-aware surface.
- [Drawer](docs/components/drawer.md) · Present short content or a scrollable list in a modal bottom sheet.
- [Separator](docs/components/separator.md) · Add a decorative divider with layout-specific insets.
- [Input](docs/components/input.md) · Enter text or choose a native option using the Input surface and accessories.
- [Slider](docs/components/slider.md) · Adjust a numeric value within a bounded range.
- [Field](docs/components/field.md) · Associate a form control with its label, hint, and validation message.
- [Select](docs/components/select.md) · Choose one option from a compact native menu.
- [Markdown](docs/components/markdown.md) · Apply Blank prose styles to rendered content.
- [Notification](docs/components/notification.md) · Present an actionable update with a tone-colored leading icon.
- [Snackbar](docs/components/snackbar.md) · Show an informational surface with optional actions or dismissal.
- [Tooltip](docs/components/tooltip.md) · Open a Snackbar popover anchored to a button.
- [Toast](docs/components/toast.md) · Show a transient notification through the shared viewport.
- [Decision log](docs/decisions.md)
