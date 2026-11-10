# Indicator

Indicator presents a count or a signal beside another element. It follows the
[Indicator in Figma](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=61%3A1637)
with sizes XS, XS Large, S, and M and tones Attention, Action Primary, and Neutral Primary.

Pass a number for a count or `dot` for a status signal. Both render as a solid
circle at XS (6 px) and XS Large (12 px). Numeric indicators retain their exact
count as an accessible label at both sizes. Use `value="dot"` with either
size for a standalone solid circle. The legacy `hidden` value maps size M to
XS Large and size S to XS. Dot and Digit share a content color token. An Always Inverted Badge
sets the inner dot to static white in both themes.

Enable `hasBorder` for a 1 px separating ring. The default ring is white.
Set `--blank-indicator-backing` on the surrounding surface to match its color.
Supply a `label` when the indicator conveys meaning that surrounding text
does not cover. An unlabeled numeric indicator exposes the number as text.

Numeric values above 99 display as `99+`. Supply a label with the exact
count when it matters to assistive technology. Storybook samples distinct counts across both matrices, with one overflow
example.
