# Checkbox

Checkbox controls an independent choice. For partial group selection, use
`indeterminate` and derive it from the child values. The parent owns the
selection logic. The component applies the native indeterminate state.

The visible square is 20 px inside a 24 px control area. CSS draws its
border and fill. The checked and mixed states use the catalog's
`checkmark-2-small` and `minus-small` icons, positioned inside the square
so switching state keeps the row aligned. Supply a visible label or an
accessible name.

The marks fade in and out over 100 ms as the native state changes. The
square's fill updates immediately. Reduced motion switches the marks
immediately.
