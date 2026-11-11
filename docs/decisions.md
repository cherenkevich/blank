# Design and implementation decisions

## Keep a Figma snapshot and generate CSS

The project imports Figma Variables into JSON and generates CSS custom
properties from that snapshot. This preserves variable IDs and references for
future imports and gives React and Storybook one shared set of tokens. Colors
defined as a base color plus opacity keep both parts in the generated CSS.
The current snapshot covers Primitives, Themes, and Sizes. Figma text, paint,
and effect styles are a separate layer to import as needed.

## Publish the frontend and Storybook in one release

The deployment script builds both outputs and serves Storybook under
`/storybook/`. It verifies the frontend and the Storybook entry points over
HTTPS and restores the previous release if the checks fail. The production
Apache configuration requires revalidation for Storybook's entry pages and
story index so browsers are less likely to combine files from different
releases.

## Match component names to Figma

The first component was initially called Switcher in code. We renamed it
Toggle to match Figma and use the same name in React and Storybook. Its
[component notes](components/toggle.md) record the behavior we refined on
mobile.

## Keep Radio and Checkbox self-contained

Each control owns its input props and CSS in its component folder. The
small amount of duplicated code keeps either control independently editable
while both continue to use the same design tokens and interaction rules.

## Format indicator counts at the call site

Indicator accepts numbers and strings through the same text variant because
they use the same layout. Callers format counts such as `99+` where the
meaning of the count is known. An explicit kind keeps text such as `dot`
available as content alongside the dot and hidden variants.
