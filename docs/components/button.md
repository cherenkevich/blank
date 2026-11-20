# Button

## Usage contract

Use Button to run an action or submit a form. Pass `label` when the action
needs visible text. For an icon-only action (IconButton in Figma), use the
same React component with `icon` and an accessible name such as `aria-label`.
Use a link for navigation. Use [ButtonStack](button-stack.md) for the
layout of actions at the bottom of a screen.

```tsx
<Button type="submit" label="Save changes" />
<Button icon={<Icon name="email-2" variant="stroke" />} aria-label="Send email" />
```

- Defaults are `type="button"`, `size="m"`, and `variant="primary"`.
  Use `type="submit"` to submit the enclosing form.
- `loading` shows a spinner and sets `aria-busy`. The button still accepts
  pointer and keyboard activation. Set `disabled` if the action must be
  unavailable while it runs.
- Verify that both forms have the intended accessible name and that
  loading, disabled, and form submission behave as expected.

[React API](../../src/components/Button/Button.tsx) ·
[Storybook examples](../../src/components/Button/Button.stories.tsx)

## Design and implementation

[Button](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn?node-id=43-2540)
and [IconButton](https://www.figma.com/design/5omh9L8ky2tWmx1SDm2MWn?node-id=112-5176)
share a native button, size scale, and state handling.

Text buttons support optional leading and trailing icons. Text buttons
support XS through L, with heights of 32, 40, 48, and 56 px. Icon buttons
are square and support XS through L.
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
fill its container, including during loading.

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
