# Bookmark

## Usage contract

Use Bookmark to let users save or unsave an item. In a [ListItem](list-item.md),
place it in the lead or trail and let it own its hit area. Use [Toggle](toggle.md)
for a binary setting.

```tsx
<Bookmark aria-label="Save collection" defaultChecked />
```

- Give the native checkbox a stable, item-specific `aria-label`.
- Use `defaultChecked` for local state or `checked` with `onChange`
  when the caller owns the saved state. The caller handles persistence.

[React API](../../src/components/Bookmark/Bookmark.tsx) ·
[Storybook examples](../../src/components/Bookmark/Bookmark.stories.tsx)

## Design and implementation

Bookmark uses a native checkbox and a 24 × 24 px hit area. A 24 px
tertiary-color outline marks the unchecked state, and a filled red icon
marks the checked state. Disabled controls keep their shape and reduce
opacity.

On pointer press, the artwork scales to 95% in 100 ms and returns in
160 ms. The hit area stays steady. Reduced motion keeps the opacity feedback.
