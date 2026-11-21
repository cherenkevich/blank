# Markdown

## Usage contract

Use Markdown to apply Blank prose styles to rendered Markdown or
semantic React content. Parse Markdown source before passing the result
as children.

```tsx
<Markdown>
  <h2>Release notes</h2>
  <p>Projects now support custom notification settings.</p>
</Markdown>
```

- Choose heading levels that fit the surrounding page outline. Use
  semantic children for links, lists, and code.
- Content inherits the active theme and fills its parent’s available width.
  Preformatted code can scroll horizontally.

[React API](../../src/components/Markdown/Markdown.tsx) ·
[Storybook examples](../../src/components/Markdown/Markdown.stories.tsx)

## Design and implementation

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
introduces. The gap to the next block is 8 px after H1, 6 px after H2,
4 px after H3, and 8 px after H4–H6. Check the gaps before paragraphs
and lists in the Storybook example.

Markdown inherits the shared `text-wrap-style: pretty`. Preformatted code preserves
its line breaks and scrolls horizontally when needed. Code backgrounds use
the contextual Island color. Verify a code block on the page and in a Drawer
in both themes.

Inline emphasis inherits the surrounding weight and style. Links use a 0.5 px
underline with a 0.25 em offset. The Markdown story shows H2–H4 and lets their
text wrap to fit the available width.
