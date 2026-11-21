# Icon

## Usage contract

Use Icon for a catalog glyph inside text, a control, or an accessory slot.
Use [FeaturedIcon](featured-icon.md) when the glyph identifies an item through a
pictogram on a circular surface.

```tsx
<Icon name="arrow-right" variant="stroke" />
```

- Pass a catalog `name` and choose `variant="stroke"` or `variant="fill"`.
  Decorative glyphs inherit color. When a glyph sits inside an icon-only
  control, name the control.
- For the standalone 24 px action used in a ListItem accessory, pass
  `onClick` and `aria-label`. Use the icon-only [Button](button.md)
  when the action needs a standard button surface and size.

[React API](../../src/components/Icon/Icon.tsx) ·
[Storybook examples](../../src/components/Icon/Icon.stories.tsx)

## Design and implementation

The icon inherits the text color and is 24 px by default. Set
`--blank-icon-size` on the surrounding element when a different size is needed.

Pass `onClick` and `aria-label` for a standalone icon action. It uses native
button semantics, the tertiary content color, and a 24 × 24 px hit area.
Its opacity drops to 60% while pressed.

Set `tone="danger"` for a white glyph on a 20 px red circle inside the
24 × 24 px button. The circle darkens on press.

The `public/icons/fill/` and `public/icons/stroke/` folders contain the original SVG markup extracted
from the corresponding HTML exports. Their filenames use the same lowercase
kebab-case names. `catalog.json` maps those names to the source names,
labels, keywords, and categories. Keep both asset folders in sync with the
catalog when adding or removing icons.

Input and Select share the stroke `chevron-grabber-vertical`. Vite
imports it from `public/icons/stroke/` as raw SVG so it can render on the
first paint without a separate asset request. Verify that both Storybook
examples render the chevron with a `data:image/svg+xml` mask.

Set `strokeWidth` on a stroke icon to override the width of existing SVG
strokes. The default is 1.75 units of the 24-unit viewBox. The browser
reuses the original SVG file across widths. Fill icons use their original
drawing. The Storybook catalog switches between Stroke at the default width and Fill.

Catalog tiles use the secondary neutral background token. Category badges
wrap above the search field.
It uses a native radio group styled with badges. The label handles taps and
uses the badge tint for feedback. All is selected by default.
Select a category to limit the search to that category. Select All or press
the active category again to search across the catalog. The search
placeholder shows how many icons are available for the current selection.

Pagination uses large secondary icon buttons with left and right arrows.
Changing pages returns to the top of the catalog. The browser scrolls
smoothly by default and jumps directly to the top with reduced motion.
