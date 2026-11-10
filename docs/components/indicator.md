# Indicator

Indicator presents a count or a signal beside another element. It follows the
[Indicator in Figma](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=61%3A1637)
with sizes S and M and tones Attention, Action Primary, and Neutral Primary.

Pass a number to show a count. Use `dot` for the variant with an inner mark or
`hidden` for the small solid circle. The latter name describes the inner
value. The circle stays visible. The Dot SVGs preserve the artwork and colors
from Figma. Digit and Hidden use semantic tokens for their colors.

Enable `hasBorder` for a 2 px separating ring. The default ring is white.
Set `--blank-indicator-backing` on the surrounding surface to match its color.
Supply a `label` when the indicator conveys meaning that surrounding text
does not cover. An unlabeled numeric indicator exposes the number as text.
