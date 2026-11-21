# PageHeader

## Usage contract

Use PageHeader for the title of a screen, with optional description,
back navigation, and screen actions. Use [SectionHeader](section-header.md)
for a heading within the screen.

```tsx
<PageHeader title="Billing" description="Manage payment methods and invoices." />
```

- The expanded header defaults to `as="h1"` and `size="l"`. Choose the
  heading level from the page outline. Choose the visual size independently.
- In [Drawer](drawer.md), use the expanded header with `as="h2"` and `size="s"`.
- In the expanded header, supply `toolbarStart` when using `toolbarEnd`.
  Give icon-only controls accessible names.
- Use `compact` for a single header row. The screen owns fixed placement.
  For a document-scrolling screen with an expanded-to-compact transition,
  use [ScrollPageHeader](#on-scroll) and share action handlers and state.

[React API](../../src/components/PageHeader/PageHeader.tsx) ·
[Storybook examples](../../src/components/PageHeader/PageHeader.stories.tsx)

## Design and implementation

Pass one optional Body M paragraph through `description` and a static
Badge through `badge`. Expanded headers use Badge S (24 px).
Compact headers use Badge XS at a fixed height of 18 px, matching
ListItem's size S primary text marker.
Add 6 px after the nonbreaking space before the
badge, or 8 px with Heading S. The badge flows with the title and stays
with its final line. Expanded headers have 24 px of horizontal padding
and 20 px of vertical padding. The gap before the description is 8 px
for L, 6 px for M, and 4 px for S.

Use `toolbarStart` for back navigation and `toolbarEnd` for actions,
including an optional overflow menu. Render actions only when the start
slot is present. Use filled Button variants for navigation and actions.
The controls wrap as needed and use
their native tab order. The toolbar adds 4 px of top padding and sits 16 px above the title. Use 48 px
touch targets and give icon-only buttons accessible names.

[Storybook demo](https://blank.cherenkevich.com/storybook/?path=/story/blank-components-page-header--variants)

Check that the three expanded sizes in Storybook wrap the same long title
and description at the full demo width and at 320 px.

## Compact

Set `compact` for a single toolbar row in normal flow. This mode has its
own text styles, Body M Compact Emphasis for the title and Body S Compact
in secondary color for the optional description. Each line truncates
independently, with the full string in the DOM. The fixed baseline for
alignment is the center of the header. The row is at least 56 px high,
with 4 px of padding at the top and bottom.
An optional static text badge or 6 px status dot sits 6 px before the title.
The title and badge are centered as a group, and the title truncates
independently of the badge. Clip only the title text so the badge's outer
outline remains visible. Pass `badge={{ kind: 'dot', label: 'Unread messages' }}`
to give the dot an accessible description.
Use `descriptionIcon` for a decorative icon before the secondary text.
It matches ListItem at 16 px with a 4 px gap and inherits the secondary
text color. The text can truncate while the icon stays visible.

Both toolbar slots are optional and independent. Use one 48 px icon action
at the start and up to two at the end, or use one GhostButton with a short
label that fits within the end slot's 96 px budget, including 16 px of
internal end padding. This places the label 24 px from the header edge
and keeps a 48 px minimum touch target. Choose a text action when the
title still fits at the smallest supported width, including in translation.
Use a recognizable icon with an accessible name for longer
titles. Mount the header in the screen's fixed container when needed.

Check the compact examples at the bottom of the Storybook demo at 320 px,
400 px, and desktop widths. Verify that the headers and separators reach
both edges of the preview, that New and Draft have the same 18 px
height, and that expanded badges are 24 px high. Check centered text
with asymmetric actions, ellipsis without overlap, and keyboard focus and
activation on each control.

## On scroll

Use `ScrollPageHeader` in a document-scrolling screen. Pass the regular
header props to `expanded` and the lightweight controls to `compact`.
Both headers share the expanded title and heading level. Give both sets
of actions the same handlers and state. The compact surface appears when
the expanded header's top passes 50 px above the viewport by default.
The `threshold` prop adjusts that distance.

The compact surface uses Elevation M and a reversible 200 ms slide with
a 160 ms opacity transition. Reduced motion uses opacity alone. Hidden
actions are inert. If focus is inside the compact header when it closes,
focus returns to the expanded header without moving the viewport.

Storybook applies this behavior to the shared header on component demo
pages. The compact header contains the component name and a back action
to Welcome. Use the [Page Header demo](https://blank.cherenkevich.com/storybook/?path=/story/blank-components-page-header--variants)
to check the threshold, quick reversals, reduced motion, and back navigation.
