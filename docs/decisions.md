# Design and implementation decisions

## Put usage contracts at the top of component notes

Use a contract for components with selection or integration decisions. A
short index description is sufficient for Separator. Primitives and Themes
document shared foundations. Use the existing component links in
[DESIGN.md](../DESIGN.md#implementation-notes) to find a component by task.
Keep the usage contract alongside the implementation and regression notes so
maintainers have one place to update when the API or behavior changes.
This lets consumers choose and compose components before opening the source.
Run `npm run docs:check` locally and before deployment to catch missing
notes, index entries, contract sections, and local links.

## Choose one Spinner shape per project

Ring and petals share sizes, tones, and loading semantics. Blank defaults to
nine petals for standalone Spinner instances and indicators inside controls.
Projects that choose the ring configure it at the React root. Storybook's
Spinner page demonstrates both shapes.

Use the neutral tone for loading indicators by default. Button inherits its
foreground on filled action surfaces and Floating to keep the indicator
legible on those backgrounds.

## Distinguish scrolling from direct horizontal dragging

A static `touch-action: pinch-zoom` stopped accidental drag cancellation but
also blocked page scrolling when a finger merely landed on a control. Use
`pan-y pinch-zoom` and a shared direction-intent helper instead. A vertical
first movement belongs to scrolling. A dominant horizontal movement of 4 px
claims the drag until release, including later vertical drift.

A non-passive `touchmove` listener is scoped to each control and calls
`preventDefault()` only for the claimed horizontal sequence. Changing CSS
`touch-action` after touch-down cannot change the browser's gesture decision.
This local exception avoids global scroll locking while preserving native
scrolling, zoom, taps, and the existing pointer-based rendering code.
Segments keeps decorative content outside hit testing so all variants share
the same gesture target.

## Keep Slider's native range beneath the full-surface interaction

The Interface Craft reference maps the whole surface to a value, snaps clicks
while dragging stays precise, and stretches past the boundaries. Blank snaps
clicks to round marks or selectable endpoints so the visible scale reflects
the actual values and step of each range.
Native range pointer behavior alone cannot express that combination. Keep a
native range for keyboard and assistive technology adjustment and form values,
then handle only pointer mapping and visual feedback on the outer surface.
This avoids replacing established range semantics with a custom ARIA slider.
Use the shared control height scale and existing semantic tokens. S through L
match Input, and the 32 px XS matches Button and Segments.

## Keep three token collections in CSS

Primitives holds base values and scales, including font families. Typography
holds the typography styles that use those primitives. Themes maps semantic
color roles to primitives for Light and Dark. The frontend and Storybook
consume the same three CSS files. Typography is the web name for the
original Sizes collection.

Storybook Primitives owns published palette values. Storybook Themes owns
published Light and Dark assignments. Bundled CSS provides defaults, and
non-color tokens are maintained in code.

## Edit color primitives in Storybook

The Primitives tool reuses the Figma plugin's OKLCH engine. It lives in Blank → Tools in
Storybook so the applied palette is visible when switching directly to a
component preview. Production Apply publishes the recipe and generated sRGB
primitives as a single revision after an inline confirmation. Unpublished
edits enable Apply and expose Reset, which reloads the published recipe. The
frontend and catalog read that revision. An editor with an older revision
must reopen before publishing. A same-origin loopback development endpoint
writes the shared primitive CSS and saves the recipe with its revision.
Scales omitted from a workspace submission remain in the CSS to preserve
existing aliases. Publication state keeps generated sRGB HEX values for
recipe and revision compatibility. Both local and production CSS serialize
those values as OKLCH so the published scales expose lightness, chroma,
and hue while preserving the approved 8-bit sRGB colors.
Existing scale names are disabled in the editor because Themes and CSS
reference primitives by name. New scales can be named before saving.

Primitives composes size S Input, Slider, and Button controls in a bottom
panel. A viewport-height grid gives the panel its natural height and
distributes the remaining height among the swatch rows. The panel follows
ButtonGroup's island background, XL
elevation, 24 px side and bottom insets, 16 px top inset, and 12 px gaps.
Harmony and palette actions stay in the bottom panel. The base swatch opens
each chromatic scale editor, and the neutral midpoint opens the neutral
editor with its tint control. The swatch rows resize when the panel changes
height.
Adding or editing a scale replaces the palette controls for the duration
of that edit. A short dock transition makes the change visible on pointer
activation. The editor uses icon controls beside a primary action that
fills the remaining width. Removal is confirmed in the same panel, with a
way back to the current draft.
Brand and neutral names use the disabled Input style. Harmony-generated
scales remain available even for recipes that previously marked them as
deleted. A saved lock controls brand inheritance for system and custom
scales and pins the base of a derived brand scale. Older ignored matches
load as locks. Clicking the lock updates the recipe immediately. The form
keeps name, color, and tint edits in a draft until Save. The palette
renders the draft color and tint through the same generator as Save.

Cyan, Purple, and Pink were removed from the built-in palette. Saved recipes
can still load with their remaining scales. Avatar keeps its original hash
slots and reassigns only initials that selected one of the removed colors.

Chromatic ramps use shared OKLCH lightness targets to make the same numbered
step more comparable across families. The closest target determines the exact
base's step. Neighboring lightness values taper from that base to the targets
at the ends of the scale. The 900 target balances the final two intervals.
Applying the palette keeps variable names and
aliases while updating the values behind them. See the
[Primitives checks](components/primitives.md).

## Sync frontend and Storybook to a fixed production directory

Apache serves the frontend and `/storybook/` from `current`, a symlink to
`live`. The deploy script synchronizes both builds together under the server's
deployment lock. It compares file contents so regenerated build timestamps
leave identical files untouched, stages changed files during transfer, and
removes obsolete files from the managed document root. This bounds disk use
without accumulating release snapshots. The script verifies the entry points
over HTTPS. To roll back, deploy the previous source revision. Apache requires
revalidation for Storybook's entry pages and story index.

## Match component names to Figma

The first component was initially called Switcher in code. We renamed it
Toggle to match Figma and use the same name in React and Storybook. Its
[component notes](components/toggle.md) record the behavior we refined on
mobile.

## Name the section heading SectionHeader

The web component originally called List Subheading can introduce any section
of content. SectionHeader describes where the component belongs and helps
people find it in Storybook when designing sections without list rows.

## Use Badge for labels, counts, and status dots

Badge exposes full labels, compact labels, counts, and dots through one
component. Indicator is still a separate Figma reference so its instances can
be nested in Chip. Web label badges use the same internal marker renderer as
standalone counts and dots. The nested slot accepts static counts or dots
and derives its size from the outer Badge, which keeps interactive badge
content out of the slot.

Full Badge variants use an outline by default so a label reads as distinct
from a compact filled button. Use the Filled tone when the label needs a
neutral background.

## Join static Input prefixes to editable text

Static prefixes such as `@` and `https://` read as part of the value.
Reserve their measured width without adding a gap before the text.

## Keep Radio and Checkbox self-contained

Each control owns its input props and CSS in its component folder. The
small amount of duplicated code keeps either control independently editable
while both continue to use the same design tokens and interaction rules.

## Format indicator counts at the call site

Indicator accepts numbers and strings through the same text variant because
they use the same layout. Callers format counts such as `99+` where the
meaning of the count is known. An explicit kind keeps text such as `dot`
available as content alongside the dot and hidden variants.

## Give ListItem one explicit row action

A link or opening action displays a chevron and spans the row. A selection
row uses a label associated with one native input, preserving its keyboard
and form behavior. Keep independent Trail buttons on rows whose action
belongs to the buttons so the row has a clear activation target.

## Align ListItem separators with the text column

The four Figma Separator variants retain fixed insets for standalone use
and explicit row overrides. The default inset for an enabled ListItem
separator follows the row's grid so its alignment updates with the
rendered Lead width, including custom assets.

## Reserve the ListItem chevron for row actions

Use a 24 px chevron to signal that the whole ListItem is interactive.
An independent GhostButton in the trail uses text and an optional leading
icon. The chevron slot sits directly after passive trail content because
the icon's internal spacing and optical offset already separate them.

## Keep ListItem trail icon actions compact

Use Icon with native button semantics for independent help actions. A
24 px target fits the trail without adding padding or shifting the artwork.
The row body stays available for reading and selecting text.

## Compose Avatars from individual Avatar instances

The group owns overlap, stacking, and overflow, so the same preview works
in the ListItem trail and on its own. Reusing Avatar keeps photo fallback,
shape, and typography consistent. Reserve the third slot for the count when
the full group exceeds three people so the preview keeps the same width.

## Give pictograms on colored surfaces their own component

FeaturedIcon composes the existing filled Icon with the shared circular shape
and palette tokens. A dedicated component keeps the pictogram's sizing and
accessible name independent of Avatar's photo and initials fallback. The name
Featured Icon reflects its role as a visual accent.

## Use Sonner for Toast behavior

Use Sonner's custom rendering API for transient notifications. Sonner handles
the stack, timers, swipe dismissal, and announcements. Blank owns the card
markup through Snackbar and uses the Floating layer for the toast surface.
A contextual hint can reuse Snackbar with placement and interaction handled
by its caller.

## Keep Snackbar action placement consistent

Hug keeps actions after the body and sizes the card to its content.
All layouts use the same GhostButton insets. Horizontal and Hug reserve space
between the body and actions so the button stays clear of the text. Vertical uses a fixed gap above the action row.

## Compose Notification from Snackbar

Notification shares Snackbar’s layout and actions. The leading glyph and
message copy convey the status independently of color. Snackbar defaults to
Island Page for in-place cards, including Notification.

## Use Tooltip for anchored Snackbar content

The design system calls the visual component Tooltip. Its content can
include buttons, so the web component uses a click-open nonmodal popover
with focus management. It composes Snackbar to share its layouts and
chooses the SVG pointer from the resolved placement after collision handling.
The panel and pointer share the Floating layer in the dark theme.

## Keep ButtonGroup placement in the screen layout

The screen owns the scroll region and reserves a bottom row for persistent
actions. This keeps the last content reachable when actions wrap into more
rows or the disclaimer takes up more space. Background and elevation can
be chosen independently of that placement.

## Use shorter vertical offsets for elevation shadows

Halve the Figma vertical offset, round down to whole pixels, then multiply
by 0.8. A smaller offset lets more of the shadow reach the visible top edge
of surfaces such as a bottom-pinned ButtonGroup. Use the same scaling for
Tooltip's shaped shadow. Add 1 px to each layer's vertical offset in S, M,
and L to bring those shadows slightly lower. Keep the existing blur and spread.

Elevation XXL extends XL with wider blur at the same offsets. This lets more
of the shadow show above the pinned surface without casting it farther down.
ButtonGroup uses XL for a tighter shadow with 13% opacity in both layers
to make the edge easier to see.

## Use readable display names in Storybook

Disable the Controls tab for the catalog. Component demo pages show multiple
examples and do not identify a single target for story args.
Keep the Actions and Interactions tabs hidden for now.

Use spaces between words in Storybook labels so compound names are easy
to scan in the catalog. React uses PascalCase. Keep published story IDs
stable so existing links and bookmarks still open the same examples.
Keep the Welcome story and its styles together in `src/storybook/`, with
a single Blank entry before Tools and Components in the Blank section and a redirect from
`blank-welcome--default`. The page contains a single centered heading.

## Keep Storybook media in the story source tree

Store images used by stories in `src/storybook/assets/` and import them
from the stories that use them. This gives shared demo images one home
and lets Storybook bundle them with its examples. Keep example props and
text next to their story so the examples can be read in one place.

## Use one SVG source for the inline grabber

Input and Select need the vertical grabber available on first paint.
Read the stroke SVG from the public icon catalog at build time so its
inline and public forms come from the same file.

## Keep shared component behavior and styles together

Use `src/components/shared/` for code that multiple components import.
Button, GhostButton, and Select import their shared sizing stylesheet
from there, so the stylesheet can be edited independently of Button.

## Keep compact PageHeader positioning at the screen level

The `compact` prop selects the one-row layout. Screens own fixed positioning
because placement depends on the surrounding page and scroll container.
The [PageHeader notes](components/page-header.md) describe the action slots
and text budget. Expanded and compact headers choose their badge sizes
internally. The expanded heading uses Badge S (24 px), and the compact title
keeps its 18 px text badges aligned with ListItem's primary marker.

## Compose the scroll behavior around PageHeader

`ScrollPageHeader` owns the viewport threshold, fixed placement, and
transition. Both presentations reuse PageHeader. Keeping the expanded
header in the document flow preserves the scroll position as the compact
header appears or leaves.
Storybook uses this wrapper in the shared component demo header so all
component pages demonstrate the same scroll behavior.

## Publish semantic color assignments from Storybook

Themes lists the color roles and baseline assignments defined in
`src/tools/themes/color-roles.json`. A published revision stores only changed assignments by mode.
The bundled `src/tokens/themes.css` keeps Light and Dark assignments together.
Each assignment references a primitive so later changes to that primitive
flow through to components. Opacity is retained when switching primitives.
Static content and background roles are independently editable. The editor
groups them by use so matching short names are easy to distinguish.
Palette swatches paint the opaque primitive directly to keep rounded edges
free of light fringes in Dark Theme. The selection frame uses the same
corner smoothing and adds its stroke width to the outer corner radius so
its inner edge meets the swatch. The remaining frame corners use Radius XXS
(4 px). The frame uses Red 500 at 50% opacity on the starting shade
so it can be selected again after trying other shades.
The published Themes and Primitives revisions have separate files and
share a publication lock. Both production writes accept the same signed, host-only publication
cookie. The server sets it after a successful PIN-authorized write. It
expires 365 days after issuance and is marked Secure, HttpOnly, and
SameSite=Strict. Without a valid cookie, the server checks the publication
PIN against a hash in the private server state directory. Replacing that
hash invalidates existing cookies.
The shared lock protects the failed-attempt window across both editors.
Published revisions remain publicly readable so colleagues can preview drafts.
The production API serves both revisions together
as CSS over the bundled stylesheets. Local publication writes the workspace
CSS directly. This lets the editors publish without importing Figma variables.
The Themes editor applies the active draft to its own page through the same
semantic CSS properties so components preview the changes before publication.
The bottom dock includes a scrollable component row. Menu and Toast keep
their production Dark surfaces and resolve colors against the Dark draft.
See the [Themes checks](components/themes.md).

## Use the web implementation for design verification

The web implementation and the Figma library have evolved independently.
Review component appearance and behavior in Storybook using the rules in
`DESIGN.md` and the component notes. Use the published Primitives and Themes
revisions for color values and the shared CSS tokens for other values.

## Allow upward pulls from the Drawer header

Let users grab the entire header and the external handle. Vaul already dampens
upward movement once a downward drag has started. A small install-time patch
allows these regions to start a drag upward, using the same resistance
and release logic. The patch extends the body’s scrollport into the
space opened by an upward pull. This keeps long content visible through
the bottom edge and keeps a fixed footer in view. Use Vaul’s settle timing
for both the translation and the scrollport size. Keep the list under
Vaul’s default gesture rules.
Review the patch when upgrading Vaul.

## Keep Drawer insets with its contents

Use one Drawer for both short and long content. The shell owns placement,
the tokenized surface and grip, and the viewport height limit. Headers, lists, and action stacks
provide their own insets. Position the handle above the shell so it stays
visible as the header and body scroll. Use the
optional footer for actions that stay visible during scrolling. Put
actions in the body when they should follow the fields. Use Floating
across the sheet to match a bottom-pinned ButtonGroup. Let the footer
inherit that surface. Apply elevation above the footer only when the content overflows, so pulling upward never
reveals a separate shadow beneath the action stack.

## Resolve island color from its surface

Page and Floating define the canvas for a screen and a floating panel.
Island colors are assigned independently for those two contexts so a filled
region stays visible on either canvas. The page assignment is the fallback
and Drawer provides the floating assignment to descendants. Scrim dims the
background when a modal opens. Neutral Focus belongs to the Background family. It provides an
opaque neutral fill for focused controls independently of the surrounding
surface.

The bundled Island defaults mirror the published neutral assignments.
Both contexts use Neutral 300 at 20% in Light and Neutral 500 at 10%
in Dark. Keeping the opacity in the role lets the fill blend with its canvas.

## Set Island block insets in the composition

Island owns its horizontal padding. The composition sets the start and end
insets independently because the first and last visible content can sit
inside fragments, wrappers, or interactive panels.

## Use Heading S for PageHeader in Drawer

Use the expanded PageHeader with `as="h2"` and `size="s"` for bottom
sheets. All expanded sizes use 20 px of vertical padding. The toolbar
adds 4 px of top padding so the buttons align with the 24 px side inset.


## Restore the parent when a nested Drawer closes

Synchronize Vaul’s parent transform with the controlled open state of the
nested sheet. Back can close the sheet by updating state directly, so the
parent must also restore its size and position on that path.

## Protect edits when dismissing form drawers

Forms provide their saved-state comparison to Drawer. Focus the dialog
on open so an untouched form can be dismissed immediately.
A focused field holds the sheet open on implicit dismissal. Dirty drafts
open a second sheet even when focus has moved away from the form. Back returns
to the form with the draft intact. Don’t save discards the draft and closes
both drawers.
Saving stays in the form’s submit and validation flow.

## Name neutral background levels Secondary and Tertiary

In Background and Background Active, Secondary now names the former Secondary
Dark color and Tertiary names the former Secondary color. Existing assignments
follow their colors to the new names. Toggle uses Secondary for its enabled
off track and Tertiary for its disabled track.
