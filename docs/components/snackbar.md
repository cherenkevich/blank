# Snackbar

Snackbar renders an informational surface with a title, optional description,
accessories, and actions. The Island color and Elevation M shadow are shared
Blank tokens. The title and description use Body M at 16/24 px. The title
uses Emphasis, and the description uses Regular. Ghost Button M uses its
standard 16/20 px text style.

Vertical places actions below the body. Horizontal puts them beside the body
at a standard width of 390 px. Hug places actions after the body and sizes the card to its content.
Both fixed-width layouts shrink to fit the container.
Relaxed, Normal, and Tight use 16, 12, and 8 px insets and the matching corner
radii from the Figma variants. The text block adds 4 px on each inline side.
Ghost Button adds 4 px inline and 2 px block padding in every layout.
Vertical uses a 12 px row gap. Horizontal and Hug reserve a 12 px gap
between the body and actions. The action row uses an
8 px gap between controls. Use the shared touch-target class on actions that need a 48 px coarse-pointer
target without enlarging the action row. Accessory icons inherit Secondary content color.

Pass `onDismiss` to show a 24 px close button at the upper-right edge,
aligned with the first text line. The button inherits Secondary content color
and uses a 48 px touch target on coarse pointers. Callers can supply an
accessible `dismissLabel` and control removal through the callback. When
`actions` is present, Snackbar renders the action area and suppresses Close.

Toast uses the same surface inside Sonner. For a contextual hint, the caller
owns placement, focus, and accessibility semantics.

The Variants story shows each combination of icon, description, and
action, close button, or neither for every layout at Relaxed fit. View reveals details in the example, and
the close button dismisses its example. The optional Figma pointers are outside this implementation.
