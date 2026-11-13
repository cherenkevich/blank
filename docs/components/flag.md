# Flag

Use `<Flag code="cz" alt="Czechia" />` for a standalone flag. The default
size is 24 px square. The default empty `alt` treats the image as decorative
when adjacent text supplies its meaning.

Use the Square Flags asset code, including the prefix for subfolders
(`language/en`, `other/un`). Codes are case-insensitive. Unknown codes use
the upstream `xx` image.

Flag applies the shared superellipse with CSS `corner-shape`, `border-radius`,
and `overflow: hidden`. All sizes use Radius/Full, matching Icon Button.

Storybook's Variants matrix shows all codes in the pinned Square Flags
package. Vite serves the square SVGs from the build.
