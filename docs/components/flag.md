# Flag

## Usage contract

Use Flag for a catalog flag, such as a country marker in the lead of a
[ListItem](list-item.md).

```tsx
<Flag code="cz" alt="Czechia" />
```

- Pass a Square Flags asset code. Include the catalog prefix where needed,
  such as `language/en`. Codes are case-insensitive and unknown codes
  use the catalog fallback.
- Name an informative flag with `alt`. The default empty alt text suits
  a flag whose meaning is already in nearby text. Size defaults to 24 px.

[React API](../../src/components/Flag/Flag.tsx) ·
[Storybook examples](../../src/components/Flag/Flag.stories.tsx)

## Design and implementation

Catalog subfolders include `language/` and `other/`, as in `other/un`.
The fallback asset is the upstream `xx` image.

Flag applies the shared superellipse with CSS `corner-shape`, `border-radius`,
and `overflow: hidden`. All sizes use Radius/Full, matching IconButton.

The Flag story matrix shows all codes in the pinned Square Flags
package. Vite serves the square SVGs from the build.
