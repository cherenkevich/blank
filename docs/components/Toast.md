# Toast

## Purpose and when to use

Report a transient result, warning, or error in the shared notification viewport. Use it for feedback after an action or background operation.

## When to choose an alternative

Use [Snackbar](Snackbar.md) for an inline notice that belongs beside related content or stays in the page flow. Use [Tooltip](Tooltip.md) for a message anchored to a control.

## Public API and composition

Mount `ToastViewport` once inside the app's theme root. Call `showToast` from the event or completion handler.

```tsx
showToast({ title: 'Changes saved', tone: 'success' })
```

Provide a title and optional description. Choose `neutral` (default), `info`, `success`, `warning`, or `error`. Use `action: { label, onClick }` for a follow-up action, `duration` to override the lifetime, and `layout="hug"` for a content-sized toast. Pass the ID returned by `showToast` to `dismissToast` for programmatic dismissal.

## Anatomy

Sonner manages the viewport and stack. Blank uses Sonner’s headless `toast.custom` API to render its own card. Each card composes a relaxed Snackbar with a title, optional description and status icon, and either a [GhostButton](GhostButton.md) action or a corner Close button.

## Layout and geometry

Vertical is the default. Regular toasts fill the Sonner item and use the viewport's position, bottom right by default. Hug sizes to its content within the available viewport width and uses bottom center. Viewport offsets use `--blank-spacing-24` on desktop and `--blank-spacing-16` on mobile, with safe-area space added at the top and bottom. Primitives and Themes place their regular toasts at the top right.

## States and behavior

- A toast without an action uses Sonner's timer unless `duration` is supplied. Sonner pauses finite timers while the stack is expanded, while the user interacts with it, and while the document is hidden. A toast with an action stays open by default and dismisses after the action handler runs.
- Close dismisses its card. Sonner manages the stack and swipe dismissal. In the collapsed stack, back cards show their surfaces while their controls stay out of the Tab order. Cards outside the visible stack stay out of keyboard navigation.
- The front card enters from its viewport edge over 250 ms and exits toward the same edge over 160 ms. Reduced motion makes entry and exit immediate.

## Token assignments

Toast uses Blank's Dark palette in both page modes. The surface uses `--blank-color-layer-floating` with an inset edge using `--blank-stroke-xs` and Static Content White mixed with transparency through `--blank-opacity-10`. Info uses an information circle, Success a check circle, Warning an exclamation triangle, and Error an exclamation circle. They share Content Secondary. Neutral omits the icon.

## Accessibility

Convey the outcome in the title. Sonner announces new toasts in a polite live region. Name the follow-up action by what it does. Alt+T focuses and expands the stack. Keep keyboard focus identifiable when navigating the viewport. Only visible keyboard focus on the item tints the card surface. The surface stays unchanged on hover because only the buttons are clickable. Forced colors use a system fill for the focused item. Actions show their own focus.

## Verification

Review the [Toast story](../../src/components/Toast/Toast.stories.tsx) in Light and Dark. Check Vertical and Hug, status icons, timer and explicit duration, actions, Close, and programmatic dismissal. Open several toasts and verify Alt+T, expanded and collapsed tab order, and the visible stack limit. Hover the card and its buttons. Verify that only the hovered button changes appearance. Check the focused card surface and the focus treatment on its nested actions in Light, Dark, and forced colors. Trigger several toasts rapidly to check that existing cards move smoothly as the stack updates. Verify that switching to another browser tab pauses a finite timer. Check narrow viewport and safe-area placement, reduced motion, and swipe dismissal when those behaviors change.

[React implementation](../../src/components/Toast/Toast.tsx) · [Notification API](../../src/components/Toast/notifications.tsx) · [Styles](../../src/components/Toast/Toast.css) · [Shared verification guide](../verification.md) · [Building a toast component](https://emilkowal.ski/ui/building-a-toast-component) · [Sonner headless styling](https://sonner.emilkowal.ski/styling)
