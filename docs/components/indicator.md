# Indicator

Indicator presents a count, short text, or a status signal beside another
element. It follows the
[Indicator in Figma](https://www.figma.com/file/5omh9L8ky2tWmx1SDm2MWn?node-id=61%3A1637)
with sizes XS, XS Large, S, and M and tones Attention, Action Primary, and Neutral Primary.

Use `kind="text"` with a string or number, such as `New` or `7`. The
component displays the supplied value in S and M. Format counts at the
call site when the context calls for a cap such as `99+`.

Use `kind="dot"` for a status signal. At XS (6 px) and XS Large (12 px),
both text and dot indicators render as a solid dot. Text indicators
retain their supplied value as an accessible label at these sizes.
Use `kind="hidden"` to show only the compact dot, mapping M to XS Large
and S to XS. All variants use the shared superellipse curve. Dot and text
share a content color token. An Always Inverted
Badge sets the inner dot to static white in both themes.

Enable `hasBorder` for a 1 px separating ring. The default ring is white.
Set `--blank-indicator-backing` on the surrounding surface to match its color.
Supply a `label` when the indicator conveys meaning that surrounding text
does not cover or when assistive technology needs a more specific value.
