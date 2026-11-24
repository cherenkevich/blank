# PageHeader

## Purpose and when to use

Introduce a screen with its title, optional description, back navigation, and screen actions. Use the expanded form for the main title and the compact form when a single header row is needed.

## When to choose an alternative

Use [SectionHeader](SectionHeader.md) for a heading inside the screen. Use [ButtonGroup](ButtonGroup.md) for the screen's bottom actions.

## Public API and composition

```tsx
<PageHeader title="Billing" description="Manage payment methods and invoices." />
<PageHeader as="h2" size="s" title="Delivery details" />
```

Pass a `title` and optional `description`. Expanded defaults to `as="h1"` and `size="l"`. Choose the heading level from the page outline and the visual size independently. In [Drawer](Drawer.md), use expanded `as="h2"` with `size="s"`.

In expanded mode, supply `toolbarStart` when using `toolbarEnd`. Use the start for back navigation and the end for actions or a [Menu](Menu.md). Use filled Button variants at the default M size for icon-only toolbar actions. Let expanded actions wrap when space is tight. In compact mode, the two slots are optional and independent. Use [Icon actions](Icon.md) for icon-only controls, including when the expanded toolbar uses filled Buttons for the same actions. Pass `descriptionIcon` for a decorative glyph before compact secondary text.

Use `badge` for a static text badge. Compact also accepts a dot marker. Use `ScrollPageHeader` for an expanded-to-compact transition on document scroll. Pass the expanded props and the compact presentation's controls, and share handlers and state between them.

## Anatomy

Expanded stacks an optional toolbar, a heading with an inline badge, and a description. Compact places the title and optional description in the center column, with independent start and end actions. Its badge precedes the title. ScrollPageHeader composes both presentations.

## Layout and geometry

Expanded uses `--blank-spacing-24` inline and `--blank-spacing-20` block padding. The toolbar adds `--blank-spacing-4` at the top and sits `--blank-spacing-16` above the title. Actions wrap as needed. The title-to-description gap uses spacing 8, 6, or 4 for L, M, or S. Badge S flows with the final title line.

Compact uses a minimum height of `--blank-spacing-56`, with `--blank-spacing-4` block and `--blank-spacing-8` inline padding. Use one icon action at the start and up to two at the end, or one short trailing [GhostButton](GhostButton.md) within the `--blank-spacing-96` end budget. Icon actions keep a 24 px glyph and a minimum `--blank-spacing-48` target. The title and description truncate independently. The badge and description icon retain their size. Check translated labels at the smallest supported width.

## States and behavior

- Compact renders in normal flow unless the screen places it in a fixed container.
- ScrollPageHeader shows the compact surface after the expanded header's top passes 50 px above the viewport by default. Override this with `threshold`. The compact surface uses a reversible 200 ms slide and 160 ms opacity transition. Reduced motion keeps opacity alone.
- Hidden compact actions are inert. When compact closes with focus inside it, focus returns to the expanded header without scrolling.

## Token assignments

| Part | Assignment |
| --- | --- |
| Expanded title | Heading L, M, or S Emphasis, with Content Primary. |
| Expanded description | Body M and Content Secondary. |
| Compact title and description | Body M Compact Emphasis and Body S Compact, respectively. The description uses Content Secondary and its optional icon uses `--blank-spacing-16`. |
| Compact badge | Text uses Badge XS with a height derived from Body XS line height plus twice `--blank-spacing-1`. A dot uses the Badge XS marker. |
| Scroll compact surface | Elevation M. |

## Accessibility

Use `as` to keep the heading hierarchy meaningful. Give icon-only controls accessible names and provide a label for a meaningful dot. Compact truncation retains the full text in the DOM. Actions keep native tab order. Verify that only the visible compact actions are reachable during the scroll transition.

## Verification

Review the [PageHeader story](../../src/components/PageHeader/PageHeader.stories.tsx) in Light and Dark. Compare expanded sizes and Drawer composition. At narrow and desktop widths, check wrapping, centered compact text with asymmetric actions, badge visibility, and truncation without overlap. Check Tab order and activation. In ScrollPageHeader, verify that icon-only actions render as filled Button M controls when expanded and as unfilled Icon actions when compact. At the narrowest supported width, verify the 48 px Button M size and the compact 24 px glyph within its 48 px minimum target. Test the threshold, quick scroll reversals, reduced motion, and focus return to the expanded header.

[React implementation](../../src/components/PageHeader/PageHeader.tsx) · [Styles](../../src/components/PageHeader/PageHeader.css) · [ScrollPageHeader](../../src/components/PageHeader/ScrollPageHeader.tsx) · [Shared verification guide](../verification.md)
