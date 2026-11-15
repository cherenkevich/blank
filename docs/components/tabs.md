# Tabs

Pass a tablist `label` and `items` with a unique `value`, visible
`label`, and panel `content`. Set `defaultValue` for an initial selection,
or use `value` and `onValueChange` for controlled selection.

Tabs default to size M with Body M Emphasis, a 40 px minimum height, and
16 px inline padding. Size S uses Body S Emphasis, a 32 px minimum height,
and 12 px inline padding. Both scroll in a single row without a visible
scrollbar, with 24 px of padding at each end of the row. The Storybook
scroll area reaches both edges of the preview. Both demo sizes start
at the same inset as the Page Header title.
Neighboring tabs
overlap by 4 px in S and 6 px in M. The active pill uses Active Neutral
Secondary. Tabs and the active pill use Radius/Full with shared corner
smoothing. The pill slides and resizes over 160 ms on pointer selection. Keyboard
focus and reduced motion move it immediately. Arrow keys move focus and
select the panel.

Pass an optional `indicator` on a tab. It follows the label, with a 4 px
gap in S and a 6 px gap in M. Badge markers follow the group size by default.
Choose `size: 'xs'` for a 6 px dot. Choose `size: 'xs-large'` for a
12 px dot. Give status dots a `label` when the status should be announced.
