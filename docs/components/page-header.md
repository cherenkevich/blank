# PageHeader

Use PageHeader at the top of a screen. It defaults to a native `h1`.
Use `as` to choose the heading level from the page outline and `size`
to choose Heading L, M, or S independently.

Pass one optional Body M paragraph through `description` and a static
Badge through `badge`. Heading L uses Badge XL, Heading M uses Badge M,
and Heading S uses Badge S. Add 6 px after the nonbreaking space before the
badge, or 8 px with Heading S. The badge flows with the title and stays
with its final line. The header's padding is 24 px and the description starts
8 px below the heading.

Use `toolbarStart` for back navigation and `toolbarEnd` for actions,
including an optional overflow menu. Render actions only when the start
slot is present. Use filled Button variants for navigation and actions.
The controls wrap as needed and use
their native tab order. The toolbar sits 16 px above the title. Use 48 px
touch targets and give icon-only buttons accessible names.

[Storybook demo](https://blank.cherenkevich.com/storybook/?path=/story/blank-components-page-header--variants)

## Compact

Set `compact` for a single toolbar row in normal flow. This mode has its
own text styles, Body M Compact Emphasis for the title and Body S Compact
in secondary color for the optional description. Each line truncates
independently, with the full string in the DOM. The fixed baseline for
alignment is the center of the header. The row is at least 56 px high,
with 4 px of padding at the top and bottom.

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
both edges of the preview, and check centered text
with asymmetric actions, ellipsis without overlap, and keyboard focus and
activation on each control.
