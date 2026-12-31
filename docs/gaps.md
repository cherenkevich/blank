# Design system gaps

Keep open entries actionable, with evidence and a way to verify the result. For deferred entries, record what would justify revisiting them. Resolved entries retain the decision and links to the specification or checks.

## Open

### Generated props reference and documented compositions

- **Where** [Generated API index](api/index.json), [generator](../scripts/generate-api.mjs), and the [Menu](components/Menu.md) and [Toast](components/Toast.md) specifications.
- **Observed** Each generated file describes the same-named export. The Menu and Toast pages also describe companion exports such as `MenuItem` and `showToast`. Defaults are read from source annotations. Native forwarding is derived from intrinsic React types with source annotations for separately routed props. CSS hooks and unknown-prop warnings use explicit documentation patterns.
- **Needed** Add structured sources when tooling needs companion exports, defaults applied through unannotated helpers, or caller hooks and props currently described only in free-form prose. Nested object alternatives are expanded where their properties resolve to Blank declarations. Collection element types retain their written aliases.
- **Verification** Compare the generated files with the component signatures and CSS, run `npm run docs:check`, and verify new structured entries against the relevant public examples.


### Disabled Badge actions

- **Where** [Badge specification](components/Badge.md) and [Examples → Reminders](../src/examples/Reminders.stories.tsx)
- **Observed** Interactive tags need a disabled state while lists are being edited. Badge has no shared disabled action state.
- **Current composition** Reminders renders the badges as static text, disables pointer events on the group, and uses Content Tertiary for the labels.
- **Needed** Define how an interactive Badge exposes a disabled state, including focus behavior and label color.
- **Verification** Enter Edit Lists and verify that the tags use Content Tertiary, are skipped by Tab, and cannot activate. Select Done and verify that the tag actions return.

### Checkbox shape for reminder rows

- **Where** [Checkbox specification](components/Checkbox.md) and [Reminders list detail](../src/examples/ReminderListDetail.tsx)
- **Observed** The reference uses a circular checkbox for task completion. Blank Checkbox has a single shape and the example uses it as supplied.
- **Needed** Decide whether to support a circular Checkbox for task lists.
- **Verification** Check the completion control with pointer and keyboard, including unchecked, checked, and focus-visible states inside a ListItem.

## Deferred

### Badge M height is a token candidate

- **Where** [Badge geometry](components/Badge.md#layout-and-geometry) and [Toggle geometry](components/Toggle.md#layout-and-geometry)
- **Observed** Badge M and the Toggle M track both use a local height of 28 px.
- **Decision** Keep both heights local for now.
- **Revisit when** A specific layout or sizing change requires both heights to move together. Compare the two components in that context before adding a shared token.

## Resolved

### Button and Segments label weights

Both components used a fixed weight of 500, so a custom Label weight had no effect. They now use the Label family and weight alongside their existing Body metrics. Assign a distinct Label weight in [Fonts](foundations.md) and inspect both controls after reloading Storybook.

### Single-digit Badge marker proportions

The S count in Radii measured 19.53 × 18 px for 3 because text padding widened it. [Badge](components/Badge.md) now reserves a square for one digit. Compare S and M with 99 and 99+ to verify expansion.

### Compact tool actions

Themes and Radii needed equal S buttons in an already padded toolbar. ButtonGroup previously required L and added screen insets. The [compact ButtonGroup](components/ButtonGroup.md) now supports both editors. Check Reset / Apply and Cancel / Publish at 320 px.

### Glyph-only actions in Radii

The editor painted an extra surface behind [Icon actions](components/Icon.md) and [Bookmark](components/Bookmark.md). Both now retain transparent hit areas and use keyboard outlines. Check both tones, both bookmark states and the absence of these entries in Tools → Radii.

### Radii preview interactions and Menu geometry

Inert previews prevented testing controls and the single primary button misrepresented horizontal Menu actions. The preview grid also collapsed Input. Check [Radii interactions](foundations.md#component-radii) and [concentric Toolbar corners](components/Menu.md#verification) at narrow and wide widths.

### Component corner modes

Fixed family radii prevented project-level shape changes. Named and numeric Image widths could also select different radii at 24 px. [Component radii](foundations.md#component-radii) documents the shared scale and Tools checks. Compare numeric 24 and Image S in Auto. Both use 6 px.

### Checkbox and Radio outlines render unevenly

- **Where** Unchecked Checkbox and Radio in desktop Storybook.
- **Observed** The fractional inset shadow could make the top and left edges look heavier. An unchecked indicator needs a consistent outline and a transparent center on pointer hover.
- **Resolution** Both indicators use the existing 1.5 px border token and change the border color on hover. See the [Checkbox verification steps](components/Checkbox.md#verification) and [Radio verification steps](components/Radio.md#verification).

### Reminders Tags needed a subheading with a disclosure

- **Observed** Reminders used the page heading component for Tags and positioned its disclosure in a separate layout wrapper.
- **Decision** Use [Heading](components/Heading.md) for My Lists and [Subheading](components/Subheading.md) with an H3 and a trailing icon action for Tags. List-detail sections use the same Subheading with Body typography. Both disclosures cover the full subheading and point down when expanded and right when collapsed.
- **Verification** In [Examples → Reminders](../src/examples/Reminders.stories.tsx), activate Tags from its title and chevron at a narrow width, then from the keyboard. Open a reminder list and repeat the checks on a section. Verify chevron direction, expanded state, and content visibility in both views.

### ListItem insets inside Island

- **Where** [Island layout](components/Island.md#layout-and-geometry)
- **Observed** Rows needed 16 px inline insets. Tabs and Segments used the Island’s previous 24 px inset.
- **Resolution** Island provides the [shared 16 px inline inset](components/Island.md#layout-and-geometry).
- **Verification** Compare the ListItem and tag islands in Examples → Reminders. Measure 16 px horizontally and 4 px vertically to the row edges, and 16 px on all sides of the tags container.

### Segments dark highlight mix is a token candidate

- **Where** [Segments highlight styles](../src/components/Segments/Segments.css)
- **Previous behavior** The Dark highlight mixed 20% Content Primary into Floating.
- **Resolution** Use Floating with Elevation S for the selected segment in both themes. See the [Segments specification](components/Segments.md#token-assignments).
- **Verify** In Dark, compare the selected highlight with the track and check that focus alone does not move the highlight.

### ListItem eyebrow tracking is a token candidate

- **Where** [ListItem eyebrow styles](../src/components/ListItem/ListItem.css) and [typography tokens](../src/tokens/typography.css)
- **Previous behavior** The eyebrow used Accent typography with a local 1 px tracking value.
- **Resolution** Use the shared Accent tracking token, currently 1.5 px. See the [ListItem specification](components/ListItem.md#token-assignments).
- **Verify** In the ListItem story, check the computed eyebrow tracking against the Accent token and confirm it follows a theme override.

### Button M icon offset is a token candidate

- **Where** [Button styles](../src/components/Button/Button.css) and [Button geometry](components/Button.md#layout-and-geometry)
- **Need** Decide whether the M icon offset belongs in a shared scale or should remain local.
- **Observed** M sets a 3 px offset directly. XS, S, and L use spacing tokens for the corresponding offset.
- **Verify** Compare leading and trailing icon alignment across Button sizes in Storybook.
- **Resolution** Keep the 3 px offset local to Button M. Optical alignment can require different values for different controls. Revisit a shared token when a concrete alignment role needs several offsets to change together. See [Button geometry](components/Button.md#layout-and-geometry).

### FeaturedIcon and Image XL share a 72 px footprint

- **Where** [FeaturedIcon styles](../src/components/FeaturedIcon/FeaturedIcon.css) and [Image size configuration](../src/components/Image/Image.tsx)
- **Need** Decide whether the matching footprints should share a size token.
- **Previous behavior** FeaturedIcon sets its largest surface to 72 px in CSS. Image XL sets the same width in its size configuration and uses a square by default.
- **Verify** Check the 80 px surface and centered 32 px glyph in the FeaturedIcon story. In the Separator story, check the 116 px divider inset for a ListItem with an 80 px lead.
- **Resolution** FeaturedIcon’s largest size uses existing `--blank-spacing-80`. Image XL keeps its local width of 72 px. See [FeaturedIcon geometry](components/FeaturedIcon.md#layout-and-geometry) and [Image geometry](components/Image.md#layout-and-geometry).

### Drawer discard confirmation has fixed English copy

- **Where** [Drawer discard confirmation](../src/components/Drawer/Drawer.tsx) and [Drawer specification](components/Drawer.md#states-and-behavior)
- **Need** Allow protected forms to present the discard prompt in the interface language.
- **Previous behavior** The confirmation title, Back, and Don’t save labels are set inside Drawer. Its public API supplies only the dirty-state callback for form protection.
- **Verify** Open a dirty form in a localized interface and compare the visible confirmation and accessible dialog name with the interface language.
- **Resolution** `formProtection.confirmation` accepts localized text for the heading and both actions. The heading also names the dialog. Existing callers use the English defaults. See the [Drawer specification](components/Drawer.md#public-api-and-composition).

### Shared 1.75 px stroke is a token candidate

- **Where** [Icon stroke styles](../src/components/Icon/Icon.css), [Spinner artwork](../src/components/Spinner/Spinner.tsx), [Checkbox styles](../src/components/Checkbox/Checkbox.css), [Radio styles](../src/components/Radio/Radio.css), and [icon sizing rules](foundations.md#icons)
- **Need** Decide how to express the shared base stroke that keeps indicators and adjacent icons visually consistent.
- **Previous behavior** Stroke icons and both Spinner shapes use a base width of 1.75 px at 24 × 24 px and scale proportionally. Unchecked Checkbox and Radio use the same width directly for their inset edges to match adjacent icons.
- **Verify** Compare stroke icons, both Spinner shapes, and unchecked Checkbox and Radio side by side at the 24 px reference size. Verify that a shared base change would keep their weights in step while preserving proportional SVG scaling at other sizes and explicit Icon stroke overrides. See [Icon](components/Icon.md#layout-and-geometry), [Spinner](components/Spinner.md#layout-and-geometry), [Checkbox](components/Checkbox.md#layout-and-geometry), and [Radio](components/Radio.md#layout-and-geometry).
- **Resolution** The four components use `--blank-interface-stroke`, which defaults to `--blank-stroke-l` at 1.75 px. Existing 2 px assignments use `--blank-stroke-xl`. Override the shared role in the project theme. See the [icon sizing rules](foundations.md#icons).

### ListItem selection conflicts with a prior reading behavior

- **Where** [ListItem styles](../src/components/ListItem/ListItem.css) and [ListItem specification](components/ListItem.md)
- **Prior guidance** The legacy decision for an independent trail help action described the passive row body as available for text selection. The legacy design rules disabled selection in both text columns.
- **Observed** A passive row with an independent trailing Help action leaves activation to the accessory. The row CSS applies `user-select: none`, so its primary and secondary text cannot be selected.
- **Verify** Try to select primary and secondary text in a passive row with a trail icon, then repeat in a full-row action in desktop and iPhone Safari. Confirm that text selection is suppressed and the accessory keeps its own hit area and keyboard behavior.
- **Resolution** Keep text selection disabled throughout every ListItem, including passive rows with an independent trail action. Revisit if a concrete use case requires selecting or copying row text. See the [ListItem specification](components/ListItem.md#states-and-behavior).

### Avatar initials bypass the project font role

- **Where** [Avatar initials styles](../src/components/Avatar/Avatar.css)
- **Need** Apply the project's configured typography to Avatar initials where the design calls for it.
- **Previous behavior** The initials use a literal Inter stack. Changing Blank's font roles leaves that stack in place.
- **Verify** Set a visibly different project font and compare an initials Avatar with nearby Body text in Storybook.
- **Resolution** Avatar now uses the shared `--blank-font-family-body` token at every size. See the [Avatar specification](components/Avatar.md#token-assignments).

### Date tile footprint is a token candidate

- **Where** [Date styles](../src/components/Date/Date.css) and [Date geometry](components/Date.md#layout-and-geometry)
- **Need** Decide whether the tile footprint should follow the shared size scale.
- **Previous behavior** Date sets both dimensions to 40 px directly. The shared scale already provides `--blank-spacing-40`.
- **Verify** Change the 40 px spacing token in the preview and check both axes and alignment in a ListItem lead.
- **Resolution** Date now uses `--blank-spacing-40` on both axes. See the [Date specification](components/Date.md#layout-and-geometry).

### Flag default footprint is a token candidate

- **Where** [Flag implementation](../src/components/Flag/Flag.tsx)
- **Need** Decide whether the default Flag size should follow the shared interface icon scale.
- **Previous behavior** Flag defaults to a literal 24 px on both axes, which matches `--blank-spacing-24`. Callers can supply an explicit numeric size.
- **Verify** Check default and custom sizes in a ListItem lead. Confirm that the image still reserves a square footprint before loading and that explicit sizes remain supported.
- **Resolution** The default now follows `--blank-spacing-24` on both axes. The image retains square dimension attributes and caller-supplied sizes. See the [Flag specification](components/Flag.md#layout-and-geometry) and [default size styles](../src/components/Flag/Flag.css).

### Image named footprints could follow existing tokens

- **Where** [Image size configuration](../src/components/Image/Image.tsx)
- **Need** Decide whether the S, M, and L widths should follow the shared size scale.
- **Previous behavior** The named widths are numeric constants matching `--blank-spacing-24`, `--blank-spacing-40`, and `--blank-spacing-56`. Date already follows the shared token for its matching footprint.
- **Verify** Compare named images with their neighboring controls in ListItem. Verify that both fixed squares and ratio-based frames reserve space before loading, and confirm that explicit numeric widths remain supported.
- **Resolution** S, M, and L now follow the existing shared tokens. See the [Image specification](components/Image.md#layout-and-geometry).

### Input focus edge uses a literal width

- **Where** [Input styles](../src/components/Input/Input.css) and the [Input verification steps](components/Input.md#verification)
- **Need** Decide whether the inset focus edge belongs in the focused surface treatment and should use a shared stroke token.
- **Previous behavior** Input combines Neutral Focus with a literal 1 px inset edge. The shared scale already defines `--blank-stroke-s` at that width. Forced colors use a system outline.
- **Verify** Compare focus in valid and invalid fields in Light and Dark. Check that the inset edge and focus fill remain visible and that forced colors retain the system outline.
- **Resolution** Input keeps the inset focus edge as an explicit exception to the Blank focus rule and uses `--blank-stroke-s`. See the [Input specification](components/Input.md#states-and-behavior).

### Snackbar width and Tooltip tail mask may need a shared value

- **Where** [Snackbar sizing](../src/components/Snackbar/Snackbar.css) and [Tooltip tail styles](../src/components/Tooltip/Tooltip.css)
- **Need** Determine whether the default message width and the tail mask's center band should change together.
- **Previous behavior** Both styles use a literal 390 px. Tooltip reuses the Snackbar surface.
- **Verify** Check narrow containers and Hug presentations. Resize the container and check that the Tooltip tail stays aligned and its seam stays closed.
- **Resolution** Snackbar leaves width limits to its container. Tooltip uses six individually cropped SVG masks sized to the tail box. See [Snackbar geometry](components/Snackbar.md#layout-and-geometry), the Tooltip tail assets (`src/components/Tooltip/tails/`), and the [Tooltip placement checks](components/Tooltip.md#verification).

### Align keyboard focus with hover

**Resolution** The 16 component entries in this section have been addressed under the [Blank keyboard focus rule](foundations.md#keyboard-focus). Focus stays visible with the pointer away from the control and in forced colors. [Input](#input-focus-edge-uses-a-literal-width) retains its agreed inset edge.

### Segments use a separate focus outline

- **Where** [Segments tab styles](../src/components/Segments/Segments.css)
- **Previous behavior** Keyboard focus drew a separate inset outline.
- **Verify** Tab onto the selected segment, move to an unselected segment with the arrow keys, and activate it with Enter or Space. Compare the selected segment with and without focus in Light, Dark, and forced colors. Check that selection stays recognizable while focus moves independently and after activation.
- **Resolution** Hover and keyboard focus now dim content on enabled tabs, including the selected tab. Forced colors use a focus fill and keep the selection border visible. See the [Segments specification](components/Segments.md#states-and-behavior).

### Tabs use a separate focus outline

- **Where** [Tabs focus styles](../src/components/Tabs/Tabs.css)
- **Previous behavior** Keyboard focus drew a separate inset outline.
- **Verify** In both sizes, Tab onto the selected tab, move with the arrow keys, and Tab out. Compare the same selected tab with and without focus in Light, Dark, and forced colors, including while the row scrolls. Check that the active pill or its forced-colors treatment still communicates selection.
- **Resolution** Hover and keyboard focus now use a neutral fill over the active pill. Forced colors show a system focus fill and preserve the inset selection edge. See the [Tabs specification](components/Tabs.md#states-and-behavior).

### Button uses a separate focus outline

- **Where** [Button focus styles](../src/components/Button/Button.css)
- **Previous behavior** Button draws an offset outline on keyboard focus in standard and forced colors.
- **Verify** Tab through Button variants in Light, Dark, and forced colors. Check that focus is easy to identify through the button's appearance.
- **Resolution** Button now uses the hover colors or elevation on focus, with a system fill in forced colors. See the [Button specification](components/Button.md#states-and-behavior).

### ListItem actions use a separate focus outline

- **Where** [ListItem action styles](../src/components/ListItem/ListItem.css)
- **Previous behavior** A focused row link or button draws an inset outline. Forced colors use Highlight for the outline.
- **Verify** Tab through row links, row buttons, and independent accessories in Light, Dark, and forced colors. Confirm that the focused action is easy to identify.
- **Resolution** Row links and buttons now share a hover and keyboard focus fill. Independent accessories retain their own focus. See the [ListItem specification](components/ListItem.md#states-and-behavior).

### Menu actions inherit separate focus outlines

- **Where** [Menu highlights](../src/components/Menu/Menu.css), [ListItem styles](../src/components/ListItem/ListItem.css), and [Button styles](../src/components/Button/Button.css)
- **Previous behavior** Menu adds a focus fill but vertical commands and Toolbar buttons still inherit their separate outlines from ListItem and Button.
- **Verify** Navigate both layouts by keyboard. Check that the shared highlight identifies the focused action and that forced colors keep focus visible.
- **Resolution** Vertical commands retain their row highlight, and Toolbar actions use the Button hover treatment for focus. Forced colors identify keyboard-focused actions with a system fill. See the [Menu specification](components/Menu.md#states-and-behavior).

### Actionable Badge uses a separate focus outline

- **Where** [Badge button focus styles](../src/components/Badge/Badge.css)
- **Previous behavior** The actionable badge draws a separate offset outline on keyboard focus.
- **Verify** Tab to a clickable or dismissible Badge in Light and Dark. Check that the focused badge is identifiable through its own visual treatment.
- **Resolution** Clickable and dismissible badges share a surface tint on hover and focus. Forced colors identify focus with a system fill. See the [Badge specification](components/Badge.md#states-and-behavior).

### Bookmark uses a separate focus outline

- **Where** [Bookmark focus styles](../src/components/Bookmark/Bookmark.css)
- **Previous behavior** Keyboard focus draws an offset outline around the root. Forced colors change the outline color to Highlight.
- **Verify** Tab to checked and unchecked Bookmark in Light, Dark, and forced colors. Check that focus and saved state are both visible.
- **Resolution** Hover and keyboard focus fill the control behind the saved or unsaved artwork. Forced colors use system highlight colors. See the [Bookmark specification](components/Bookmark.md#states-and-behavior).

### GhostButton uses a separate focus outline

- **Where** [GhostButton focus styles](../src/components/GhostButton/GhostButton.css)
- **Previous behavior** GhostButton draws an offset focus outline. Forced colors change the outline color to Highlight.
- **Verify** Tab to standalone and embedded GhostButtons in Light, Dark, and forced colors. Check that keyboard focus is easy to distinguish without relying on pointer hover.
- **Resolution** Hover and keyboard focus share an active foreground and label underline. Forced colors add a system focus fill. See the [GhostButton specification](components/GhostButton.md#states-and-behavior).

### Icon actions use a separate focus outline

- **Where** [Icon action styles](../src/components/Icon/Icon.css)
- **Previous behavior** Neutral and danger icon actions draw an offset focus outline. Forced colors change it to Highlight.
- **Verify** Tab to both action tones in Light, Dark, and forced colors, including in a ListItem trail. Check that the focused action is identifiable independently of hover.
- **Resolution** Hover and keyboard focus fill the neutral action or use the active danger circle. Forced colors use system highlight colors. See the [Icon specification](components/Icon.md#states-and-behavior).

### Checkbox uses a separate focus outline

- **Where** [Checkbox indicator styles](../src/components/Checkbox/Checkbox.css)
- **Previous behavior** The custom indicator draws an offset outline for keyboard focus in standard color modes.
- **Verify** Tab to unchecked, checked, mixed, and invalid checkboxes in Light and Dark. Check that focus and selection are both visible. Confirm the native treatment in forced colors.
- **Resolution** Hover and focus share the indicator’s active fill and edge. The native checkbox owns visible focus in forced colors. See the [Checkbox specification](components/Checkbox.md#states-and-behavior).

### Radio uses a separate focus outline

- **Where** [Radio indicator styles](../src/components/Radio/Radio.css)
- **Previous behavior** The custom indicator draws an offset outline on keyboard focus in standard color modes.
- **Verify** Tab into a group and move between options with the arrow keys in Light and Dark. Check that the focused option is identifiable and its checked or invalid state remains visible. Confirm native focus in forced colors.
- **Resolution** Hover and focus share the indicator’s active fill and edge. The native radio owns visible focus in forced colors. See the [Radio specification](components/Radio.md#states-and-behavior).

### Toggle uses a separate focus outline

- **Where** [Toggle focus styles](../src/components/Toggle/Toggle.css)
- **Previous behavior** A keyboard-focused switch draws an offset outline around the track in standard colors.
- **Verify** Tab to switches in both states in Light and Dark. Check focus independently of pointer hover and confirm native focus in forced colors.
- **Resolution** Keyboard focus shares the hover track color for the current state. Forced colors retain the native checkbox and its focus treatment. See the [Toggle specification](components/Toggle.md#states-and-behavior).

### Markdown links use a separate focus outline

- **Where** [Markdown link styles](../src/components/Markdown/Markdown.css)
- **Previous behavior** Keyboard focus draws an offset outline in the link's current foreground color.
- **Verify** Tab through links in prose, including links that wrap onto another line. Check Light, Dark, and forced colors for a clearly identifiable focused link.
- **Resolution** Hover and keyboard focus use the active foreground and retain the resting underline thickness, including for wrapped links. Forced colors use the same system highlight on hover and focus. See the [Markdown verification steps](components/Markdown.md#verification).

### Slider uses a separate focus outline

- **Where** [Slider focus styles](../src/components/Slider/Slider.css)
- **Previous behavior** The Slider draws a surface outline for keyboard focus and editing. Keyboard focus also changes the fill and range furniture.
- **Verify** Tab between the range and value button, then enter and exit precise editing. Check that keyboard focus stays identifiable in Light, Dark, invalid, and forced-colors states and that pointer adjustment retains its existing feedback.
- **Resolution** Range hover and focus tint the surface and reveal range furniture. The value button and editor use underlines to identify their own states. See the [Slider verification steps](components/Slider.md#verification).

### Toast stack uses a separate focus outline

- **Where** [Toast viewport styles](../src/components/Toast/Toast.css)
- **Previous behavior** The focusable Sonner toast item draws an offset outline independently of the Snackbar surface.
- **Verify** Open several toasts and use Alt+T, then Tab through the stack and its actions. Check that the focused item or control remains identifiable in both page modes and forced colors.
- **Resolution** Hover and focus tint the Snackbar card. Forced colors use a system focus fill, and nested actions keep their own treatment. See the [Toast verification steps](components/Toast.md#verification).

### Tooltip surface dismiss uses a separate focus outline

- **Where** [Tooltip surface styles](../src/components/Tooltip/Tooltip.css)
- **Previous behavior** The passive popover's Dismiss control draws a separate offset outline on keyboard focus.
- **Verify** Open a passive Tooltip from the keyboard and focus Dismiss. Check visibility in Light and Dark page modes and forced colors. Verify that interactive popovers retain their separate action targets.
- **Resolution** The focus and hover treatments tint the passive Dismiss surface and its tail together. Interactive popovers retain their own action targets. See the [Tooltip verification steps](components/Tooltip.md#verification).

### Markdown tables compress prop names on phones

- **Where** [Avatar prop table](components/Avatar.md) in Storybook.
- **Previous behavior** Body M and the surrounding prose wrap rule let the prop column shrink until identifiers broke across several lines.
- **Resolution** Tables use Body S and preserve the intrinsic width of headings and inline code. See the [Markdown verification steps](components/Markdown.md#verification).

- Input dark focus uses Neutral 400 at 10% opacity without a dedicated semantic token. The component currently defines this value locally. Verify against the [Input specification](components/Input.md#token-assignments) when the shared background scale is revised.

### Slider marks after adding the handle

- **Where** Slider marks and track clicks used the full surface width, while the handle center travels a shorter distance.
- **Needed** Align marks and click positions with the handle center at each value.
- **Resolution** Both use the handle's travel range. See the [Slider specification](components/Slider.md#layout-and-geometry).

### Link underline geometry in Fonts

- **Where** The Fonts view switch applied its own underline offset, and component decoration could override the shared thickness.
- **Needed** Keep link underlines at 0.5 px with a consistent 0.25 em offset throughout the project.
- **Resolution** The shared link rule enforces underline thickness and offset. See [foundations](foundations.md#typography).
