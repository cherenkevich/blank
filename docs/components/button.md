# Button

[Button](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn?node-id=43-2540)
and [Icon Button](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn?node-id=112-5176)
share a native button, size scale, and state handling.

Pass a label and optional leading or trailing icon for a text button.
Use an icon and an accessible name for an icon-only button. Text buttons
support XS through L, with heights of 32, 40, 48, and 56 px. Icon buttons
are square and support S through L. Both default to M and Primary.

Both button forms share Primary, Secondary, Tertiary, Floating, Warning,
and Danger, with the same colors and interaction states. Floating uses
the shared elevation tokens and a light surface in both themes.

Loading shows a centered Spinner that inherits the button's text color.
The button is circular by default. Set `fullWidth` on a text button to
fill its container, including during loading. The native button
blocks activation while loading or disabled. The button defaults to
`type="button"` and can also be used as a form submit button.

Enabled buttons scale to 97% on press in 100 ms and return in 160 ms.
Reduced motion skips the scale.

Icon slots use 20 px artwork in XS and S, and 24 px artwork in M and L
for both button forms. Text buttons offset each icon 4 px toward its
outside edge to match the optical spacing in Figma.
