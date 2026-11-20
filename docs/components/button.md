# Button

[Button](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn?node-id=43-2540)
and [IconButton](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn?node-id=112-5176)
share a native button, size scale, and state handling.

Pass a label and optional leading or trailing icon for a text button.
Use an icon and an accessible name for an icon-only button. Text buttons
support XS through L, with heights of 32, 40, 48, and 56 px. Icon buttons
are square and support XS through L. Both default to M and Primary.
Icon buttons use the shared superellipse curve, including when loading.

Both button forms share Primary, Secondary, Tertiary, Floating, Warning,
and Danger, with the same colors and interaction states. Floating uses
the shared elevation tokens and a light surface in both themes.
Warning uses Orange 500 at rest and Orange 600 on hover and press in both
themes through `color/bg/warning-primary` and
`color/bg-active/warning-primary` in Themes. Text and icons use
the shared Static Content Inverted Primary token, also used by Danger.

Loading shows a centered Spinner. Secondary and Tertiary use the neutral
tone. Filled action buttons and Floating use the button foreground for contrast.
A loading text button has equal width and height by default. Set `fullWidth` on it to
fill its container, including during loading. Both forms remain clickable
and keyboard-accessible during loading unless `disabled` is set. The button defaults to
`type="button"` and can also be used as a form submit button.

Enabled buttons scale to 98.5% in L and 97% in XS through M for gentler
feedback on the larger surface. They compress in 100 ms and return in 160 ms.
Scale the visual surface inside the native button so its hit area and the
anchor rectangle used by floating panels stay fixed.
Reduced motion skips the scale.

Icon slots are 16 px in XS, 18 px in S, 20 px in M, and 24 px in L.
The shared Icon inherits the slot size in both button forms.
Text buttons offset each icon toward the outside edge by 1 px in XS,
2 px in S, 3 px in M, and 4 px in L. The gap to the label is 5 px in XS, 7 px in S, and 8 px in M and L.

Pass `indicator={{ kind: 'dot', label: 'New updates' }}` for a red status dot
or `indicator={{ kind: 'count', value: 3, label: '3 unread' }}` for a count.
The red Attention indicator sits on the upper trailing corner of either
button form. Text buttons use a 6 px dot in XS and a 12 px dot in S, M, and L.
Icon-only buttons default to a 6 px status dot. Set the dot's
`size` explicitly to override the default. Counts render as 6 px dots in Button XS and S,
as 18 px text markers in M, and as 20 px text markers in L.
The button announces the count through its accessible description.

The Storybook demo shows sizes from L to XS. Text buttons in size L fill
their group’s width, and the remaining examples wrap as needed.
