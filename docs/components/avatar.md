# Avatar

## Usage contract

Use Avatar to identify one person with a photo or initials. Use
[Avatars](avatars.md) for a compact group preview.

```tsx
<Avatar name="Alex Morgan" src="/people/alex.jpg" />
```

- Pass the person’s `name` and an optional `src`. Missing or failed
  images fall back to initials derived from the name. Use `initials`
  to override the fallback. Size defaults to `xl`.
- An informative avatar retains the person’s accessible name when it
  falls back to initials. Set `decorative` when nearby text already
  identifies the person.

[React API](../../src/components/Avatar/Avatar.tsx) ·
[Storybook examples](../../src/components/Avatar/Avatar.stories.tsx)

## Design and implementation

Avatar displays a photo or initials in sizes S (16 px), M (20 px), L (24 px),
and XL (40 px), following the [Figma Avatar](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=443%3A6288).
The default initials tone uses the static secondary neutral background
token at every size.

An informative photo uses the person's name as alt text. When initials
replace the photo, the avatar keeps the same accessible name. The fixed
size reserves space before the photo loads and shows a light gray background.
The photo fades in over 160 ms after loading. With reduced motion it appears
immediately. Changing the image URL starts a new loading state.
Loading priority follows the
browser default because the component can appear anywhere on a page.

Photos and initials use the shared superellipse curve at every size.
For a decorative color preview, pass empty initials and a custom background
through `style`. Use the decorative variant when the row text names the color.

Set `hasBorder` to draw a 1 px white ring outside the avatar in both themes.
The ring leaves the image area intact. Initials compensate for trailing
letter spacing to keep the letters centered. In Storybook, the Portrait control selects one of four bundled photos or
picks one at random when the story opens. The photo rows share that choice
so the sizes and border can be compared on the same image.

Pass `status` with a `tone` and a localized `label` to show a status dot on
either a photo or initials, at any size. The available tones are `positive`
(green), `neutral-primary` (opaque Neutral 500), and `attention` (red). The label is
accessible even when the avatar is decorative. Set
`--blank-avatar-status-backing` when the surrounding surface differs from
the page background. XL (40 px) uses a 12 px XS Large dot that extends
2 px past the right edge and aligns with the bottom edge. Smaller avatars
use a 6 px XS dot.

For an icon badge on XL, pass `status={{ kind: 'icon', icon: 'heart',
color: 'pink', label: 'Liked' }}`. Use a filled catalog icon and a localized
status label. The [XXS Badge](badge.md) sits in the lower-right corner
and extends 4 px past the avatar's right edge. Its 1 px ring uses the
same backing color as the dot.
Smaller avatars render icon statuses without a badge.

Initials use 14 px in XL and Avatar-specific font sizes in smaller variants. Set `tone="always-inverted"` for
white initials on black, or pass a palette color such as `tone="blue"` for
white initials on its 500 shade. The tone applies when initials are shown.

Use `tone="auto"` for a stable palette color based on the initials, whether
supplied or derived from the name. One or two ASCII letters map to one of
five palette colors at shade 500. Case does not affect the mapping.
Initials that previously selected Cyan, Purple, or Pink now select Green,
Blue, or Red, respectively. Initials that previously selected Amber still
select Yellow.
Other initials keep their text and use the default gray. Several sets of
initials can share a color. The auto row in Storybook picks one or two
random letters on mount and uses the same initials at every size.
