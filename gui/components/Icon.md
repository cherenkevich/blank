# Icon

## Purpose and when to use

Show a catalog glyph in text, a control, or an accessory slot. Use the standalone action form for a compact icon action, for example in a [ListItem](ListItem.md) trail.

## When to choose an alternative

Use [FeaturedIcon](FeaturedIcon.md) for a pictogram on a circular surface, [Flag](Flag.md) for catalog flags, and [Button](Button.md) for an icon-only action that needs a standard button surface or size.

## Public API and composition

```tsx
<Icon name="arrow-right" variant="stroke" />
<Icon name="circle-info" variant="stroke" aria-label="Show details" onClick={showDetails} />
```

Pass a catalog `name` and choose `variant="stroke"` or `variant="fill"`. Use `strokeWidth` to override existing strokes in a stroke asset, in viewBox units. Use `onClick` and `aria-label` for a standalone native button action. That form also accepts `disabled`, `aria-expanded`, and `aria-controls`. Set `tone="danger"` for a destructive accessory action.

## Anatomy

A decorative span uses the catalog SVG as a mask and `currentColor` as its paint. The action form wraps the artwork in a native button. The danger action adds a circular background behind the glyph.

## Layout and geometry

The glyph is square and nonshrinking. It uses the nearest `--blank-icon-size` with `--blank-spacing-24` as the default. Set the size on the surrounding element or use a component slot that already supplies it. Standalone actions use a square target sized by `--blank-spacing-24`. The danger circle and glyph use `--blank-spacing-20` within that target.

## States and behavior

- Inline stroke artwork uses `--blank-interface-stroke` on the 24-unit viewBox. The artwork and stroke scale together. An explicit `strokeWidth` overrides the theme for that icon. The source mask is available while the inline artwork loads. Fill artwork uses its original mask.
- The shared stroke grabber used by Input and Select is imported at build time and rendered as inline SVG on first paint.
- A neutral action dims its artwork on press. A danger action keeps the glyph opaque on press and changes the background. Disabled actions dim their glyph and use native disabled behavior.
- Hover and visible keyboard focus fill the neutral action target or change the danger circle to its active color. Forced colors use a system focus fill behind each glyph.

## Token assignments

| Treatment | Assignment |
| --- | --- |
| Decorative | Inherits `currentColor` and the host's `--blank-icon-size` when supplied. |
| Standalone action | `--blank-color-content-tertiary` and `--blank-opacity-60` for pressed or disabled artwork. |
| Danger action | `--blank-color-static-content-white` on `--blank-color-bg-danger-primary`, switching to `--blank-color-bg-active-danger-primary` on press. |

The [catalog metadata](../../src/components/Icon/catalog.json) and the original fill (`public/icons/fill/`) and stroke (`public/icons/stroke/`) assets share the same lowercase kebab-case names. Keep them in sync when changing the catalog.

## Accessibility

The glyph is hidden from assistive technology. Give an icon-only control an action-specific accessible name. When using Icon inside another button or link, put the name and activation on that control.

## Verification

Review the [Icon catalog story](../../src/components/Icon/Icon.stories.tsx) in Stroke and Fill. For asset changes, check name and variant mapping and confirm that a stroke override preserves the glyph and scales with its size. For grabber changes, verify the first-paint inline SVG in Input and Select. For action changes, compare hover and visible keyboard focus on neutral and danger actions, including ListItem accessories. Check pointer and keyboard activation, disabled state, and danger contrast in Light, Dark, and forced colors.

[React implementation](../../src/components/Icon/Icon.tsx) · [Styles](../../src/components/Icon/Icon.css) · [Asset loading](../../src/components/Icon/iconAssets.ts) · [Shared verification guide](../verification.md)
