# Markdown

Markdown styles rendered Markdown or semantic React children. It fills the parent's
available inline width and inherits the active Blank theme. Pass heading levels
that fit the surrounding document.

Prose uses Body M. H1–H4 use the heading scale from L to XS.
H5 and H6 use the Body M size and line height.

| Heading | Typography token | Size | Line height |
| --- | --- | ---: | ---: |
| H1 | Heading L | 30 px | 36 px |
| H2 | Heading M | 25 px | 32 px |
| H3 | Heading S | 20 px | 28 px |
| H4 | Heading XS | 16 px | 24 px |
| H5 | Body M | 16 px | 24 px |
| H6 | Body M | 16 px | 24 px |

Use more space above a heading than below it to group it with the text it
introduces.

Markdown inherits the shared `text-wrap-style: pretty`. Preformatted code preserves
its line breaks and scrolls horizontally when needed.

Inline emphasis inherits the surrounding weight and style. Links use a 0.5 px
underline with a 0.25 em offset. The Markdown story shows H2–H4 and lets their
text wrap to fit the available width.
