# Interface judgment

## Give each element a job

Start with the user's task and inspect the navigation, actions, and content already on the screen. Keep each section, control, or badge that adds information or enables a useful action. A breadcrumb can provide the return route when it leads where the user needs to go.

## Show context where it helps

Place units next to values, consequences next to the decisions they affect, and recovery instructions where an error occurs. Keep labels, validation messages, and instructions that help users complete the task. Remove helper text that repeats a nearby label.

## Give each fact a primary place

Choose the presentation that fits the task. A chart shows a trend, and a table supports exact lookup. Repeat information when the second presentation serves a distinct purpose.

## Match appearance to behavior and hierarchy

Style read-only dates as metadata and use an established control for editable dates. Give equivalent headings the same visual treatment. Use grouping and spacing to establish hierarchy before adding another text style, surface, or divider.

## Keep persistent controls in the layout

The screen owns fixed positioning for ButtonGroup and compact PageHeader. Reserve room for bottom actions as their rows or disclaimer grow so the final content remains reachable. Keep the expanded PageHeader in flow when the compact presentation appears so the scroll position stays stable. In a Drawer, put actions in the optional footer when they must remain available while scrolling, and in the body when they should follow the fields.

## Compose list rows around one action

Use the full ListItem row for navigation or a native selection control. Use a passive row when an independent trailing control owns activation. Align separators to the actual text column when lead widths vary and omit the separator after the last row. Use consistent media widths within a group when rows need a shared text alignment.

## Give images and loading states a consistent treatment

Give informative images text that serves the same purpose. Use empty alt text when an image repeats an adjacent name or serves as decoration. Reserve the image footprint while it loads. Choose one Spinner shape per project for standalone loading and loading inside controls. Blank uses petals.
