# Separator

[Source in Figma](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn/Blank?node-id=209-3845)

Separator is a decorative 0.5 px rule using the Separator border color token.
The web token increases contrast against the page in both themes. It uses
80% of Neutral 200 in Light and 80% of Neutral 800 in Dark.
Its insets follow the inline direction.
The Storybook demo spans the preview width so each variant shows its own insets.

| Variant | Figma | Start | End |
| --- | --- | ---: | ---: |
| `no-bleed` | No bleed | 0 px | 0 px |
| `full-width` | Full-width | 24 px | 24 px |
| `left-20` | Left: 20px | 60 px | 24 px |
| `left-36` | Left: 36px | 76 px | 24 px |

The named left variants accommodate leading assets of 24 px and 40 px
with a 12 px gap. Use [List Item's separator prop](list-item.md) to follow
the width of the actual Lead.

With the default row padding, the line starts 24 px from the edge without
a Lead. Leads of 24, 40, 56, and 72 px move that start to 60, 76, 92, and
108 px respectively. The Storybook demo shows these List Item insets.
