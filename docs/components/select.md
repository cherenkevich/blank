# Select

Select uses Ghost Button typography and action colors with a vertical
chevron. The native single-choice HTML select is the interactive trigger.
Pass options as children and give the control an accessible name through a
label, `aria-label`, or `aria-labelledby`. Use `value` with `onChange`
for controlled selection or `defaultValue` for an initial value. Use
`leadingIcon` for a decorative image beside the selected value. It shares
the selector’s tap target and scales with the chevron.

Use `size="xs"`, `size="s"`, or `size="m"` (default). Each size
shares its typography with Ghost Button. The chevron is 16 × 16 px in XS,
18 × 18 px in S, and 24 × 24 px in M. Use a 2 px gap before the chevron
and offset it 4 px toward the inline end for optical alignment.

The browser opens the system menu. The chevron matches the value color,
including Content Tertiary when disabled. Visible focus changes the color of the value and chevron. The trigger dims on press and scales to 97% on pointer press. The transition
takes 100 ms on press and 160 ms on release. Reduced motion skips the scale.
Use Select in a List Item
trail or in the prefix and suffix of Input. Use `Input as="select"` for a
full-width field.
