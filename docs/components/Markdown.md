# Markdown

## Purpose and when to use

Apply Blank prose styles to rendered Markdown or semantic React content, such as release notes, articles, or help text.

## When to choose an alternative

Use [PageHeader](PageHeader.md) for a screen title with navigation or actions. Use a Markdown renderer when starting with Markdown source, then pass its rendered output to this component.

## Public API and composition

```tsx
<Markdown lang="en">
  <h2>Release notes</h2>
  <p>Projects now support custom notification settings.</p>
</Markdown>
```

Pass semantic children. The wrapper accepts native div props, including `lang` and `className`. The parent layout sets the reading width and surrounding insets.

## Anatomy

A single wrapper styles descendant headings, paragraphs, lists, links, code, rules, and images. The children retain their HTML semantics and own any interactions.

## Layout and geometry

Prose fills the available width and wraps long content. Consecutive top-level blocks use the Body M paragraph spacing token. Headings after the first block use `--blank-spacing-32` above them. The following block uses `--blank-spacing-8` after H1 and H4–H6, `--blank-spacing-6` after H2, or `--blank-spacing-4` after H3.

Lists use `--blank-spacing-24` at the inline start and `--blank-spacing-4` between sibling items or before a nested list. Images fit the available width while preserving their proportions.

## States and behavior

Prose inherits the shared pretty wrapping behavior. Preformatted code preserves line breaks and scrolls when needed. Inline emphasis inherits the surrounding weight or style. Links use native navigation and the shared link treatment. Hover and visible keyboard focus share the active link color. In forced colors both use a system highlight fill and foreground. Underline thickness stays the same across all states, including on wrapped links.

## Token assignments

| Part | Assignment |
| --- | --- |
| Prose | Body M family, size, and line height with Content Primary. |
| H1–H4 | Heading L, M, S, and XS size, line height, and tracking, respectively. |
| H5–H6 | Body M size and line height. |
| All headings | Display family and Heading L emphasis weight. |
| Links | Content Action Primary and the shared underline. |
| Inline and block code | Monospace at `0.875em` on contextual Island, with Island Page as the fallback. Blocks use Radius S and shared corner smoothing. |
| Horizontal rule | `--blank-stroke-xs` and `--blank-color-border-separator`. |

## Accessibility

Choose heading levels that fit the surrounding outline. Use semantic links, lists, and code, and provide alternative text for informative images. When keyboard users need to scroll a code block, make the block focusable and give it a meaningful name, as in the Storybook example.

## Verification

Review the [Markdown story](../../src/components/Markdown/Markdown.stories.tsx) in Light and Dark. Check long headings and paragraphs, heading-to-list spacing, nested lists, link activation and focus, and keyboard scrolling for overflowing code. At a narrow width, compare hover and focus on a link that wraps across lines in Light, Dark, and forced colors. Check contextual code backgrounds on Page and inside Drawer when changing surface assignments.

[React implementation](../../src/components/Markdown/Markdown.tsx) · [Styles](../../src/components/Markdown/Markdown.css) · [Shared verification guide](../verification.md)
