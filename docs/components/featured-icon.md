# FeaturedIcon

## Usage contract

Use FeaturedIcon for a pictogram on a circular surface, such as a category
or place in a [ListItem](list-item.md) lead. Use [Icon](icon.md) for a
catalog glyph embedded in text or a control.

```tsx
<FeaturedIcon name="email-2" size={40} />
```

- Pass a catalog `name`. Size defaults to 40 px, with 56 and 72 px
  also available. Omit `color` to follow the current theme.
- FeaturedIcon is decorative by default. Pass `label` if the pictogram
  conveys information that nearby text does not provide.

[React API](../../src/components/FeaturedIcon/FeaturedIcon.tsx) ·
[Storybook examples](../../src/components/FeaturedIcon/FeaturedIcon.stories.tsx)

## Design and implementation

FeaturedIcon centers a filled Icon on a circle
with Radius/Full and shared corner smoothing. Like IconButton S and L,
size 40 uses an 18 × 18 px Icon and size 56 uses a 24 × 24 px Icon.
Size 72 matches the dimensions of the
[Image size XL](image.md) and uses a 32 × 32 px Icon.
The surface disables text selection.

The default uses Background Neutral Secondary and Content Primary, which
follow the theme. Pass `black`, `neutral`, or a color from the shared palette
to use a fixed black or 500 background with a fixed white icon.
