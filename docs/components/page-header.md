# Page Header

Use Page Header at the top of a screen. It defaults to a native `h1`.
Use `as` to choose the heading level from the page outline and `size`
to choose Heading L, M, or S independently.

Pass one optional Body M paragraph through `description` and a static
Badge through `badge`. Heading L uses Badge XL, Heading M uses Badge M,
and Heading S uses Badge S. Add 2 px after the nonbreaking space before the
badge, or 4 px with Heading S. The badge flows with the title and stays
with its final line. The header's padding is 24 px and the description starts
8 px below the heading.

Use `toolbarStart` for back navigation and `toolbarEnd` for actions,
including an optional overflow menu. Render actions only when the start
slot is present. Use filled Button variants for navigation and actions.
The controls wrap as needed and use
their native tab order. The toolbar sits 16 px above the title. Use 48 px
touch targets and give icon-only buttons accessible names.

[Storybook demo](https://blank.cherenkevich.com/storybook/?path=/story/blank-components-page-header--variants)
