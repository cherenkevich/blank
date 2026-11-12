# Bookmark

Bookmark uses a native checkbox and a 24 × 24 px hit area. A 24 px
tertiary-color outline marks the unchecked state, and a filled red icon
marks the checked state. Disabled controls keep their shape and reduce
opacity. Give each Bookmark an accessible name with `aria-label`.

On pointer press, the artwork scales to 95% in 100 ms and returns in
160 ms. The hit area stays steady. Reduced motion keeps the opacity feedback.

Use `defaultChecked` for an uncontrolled Bookmark, or `checked` and
`onChange` to control it. Pass Bookmark as a List Item `lead` or `trail`
to let the user save or unsave an item independently of the row.
