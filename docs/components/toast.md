# Toast

Mount one `ToastViewport` inside the app's theme root. Use `showToast` from
`src/components/Toast/notifications` to show a transient notification. It returns an ID
that can be passed to `dismissToast`.

Toast renders a Snackbar with Relaxed fit and defaults to vertical layout.
An inset outline uses Stroke XS and Static Content White at 10% opacity.
It shows either an action or a close button. The 24 px close button aligns
with the first text line in the upper-right corner. On coarse pointers its
48 px tap target does not affect card height.
Toast uses Blank’s Dark palette in both page themes. Info, success, warning, and error use
different icons with the same Secondary content color. Give each notification a title that conveys
its status in text. An optional description provides context. Toasts with an
action stay open by default. Activating the action or the close button dismisses
the toast.

Sonner places regular toasts at the bottom right and inline toasts at the
bottom center by default. Primitives and Themes set the viewport's `position` to
`top-right`, with the top safe area included on mobile. Sonner manages timers and gestures and
announces new notifications in a polite live region. Use Alt+T to focus and
expand the stack from the keyboard. A collapsed back card shows its surface
at Sonner’s default opacity. Its handle and controls stay out of the Tab
order until expanded.
Toasts beyond Sonner’s visible limit stay hidden from keyboard navigation.

The front toast starts outside its viewport edge and slides into the
24 px desktop or 16 px mobile inset, including the mobile safe area.
It eases in over 250 ms and returns past the same edge in 160 ms on dismissal.
Sonner handles stack movement and swipe gestures. With reduced motion,
the toast appears and disappears immediately.

The Storybook Toast story randomizes the title, description, icon, and
choice of action or close button for either trigger. Show an inline toast uses the Hug
layout with content-sized width and a viewport limit.
Toggle Dark mode while a toast is open to compare the stack against both page backgrounds.
