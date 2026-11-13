# Flag

Use `<Flag code="cz" alt="Czechia" />` for a standalone flag. The default
size is 24 px square. The default empty `alt` treats the image as decorative
when adjacent text supplies its meaning.

Use the Circle Flags asset code, including the prefix for subfolders
(`language/en`, `other/un`). Codes are case-insensitive. Unknown codes use
the upstream `xx` image.

Storybook's Variants matrix shows all asset codes from the pinned HatScripts
snapshot, including aliases. Vite serves the SVGs from the build. The upstream
React wrapper has its own list of recognized codes, so Blank resolves paths
directly from the assets.

When updating the pinned archive in `package.json`, refresh `aliases.json`
from the symlinks in the upstream checkout. npm drops those symlinks during
installation. Each key is the flag path without `flags/` or `.svg`, and
each value is the corresponding resolved SVG path in the same format.
