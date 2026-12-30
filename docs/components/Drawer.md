# Drawer

## Purpose and when to use

Present a focused task in a modal bottom sheet. Use it for a short message, a list of choices, or an edit flow that returns users to the current screen.

## When to choose an alternative

Use [Menu](Menu.md) for commands anchored to a trigger and [Tooltip](Tooltip.md) for contextual information attached to a control. Use a dedicated screen when the task needs its own navigation or more room than a sheet affords.

## Public API and composition

```tsx
<Drawer
  triggerLabel="View delivery details"
  title="Delivery details"
  header={<Heading as="h2" size="s" title="Delivery details" />}
  footer={close => <ButtonGroup primary={{ label: 'Done', onClick: close }} />}
>
  <DeliveryDetails />
</Drawer>
```

| Prop | Use |
| --- | --- |
| `trigger` | Optional custom trigger element. Forward the supplied ref and button props to its interactive surface. |
| `triggerLabel`, `title`, `description` | Name the trigger and dialog. Supply a description when opening the sheet should announce a short summary. |
| `header`, `children` | Provide content or a render function that receives `(close, requestClose)`. Use an expanded [Heading](Heading.md) with `as="h2"` and `size="s"` for a visible heading. |
| `footer` | Render persistent actions with the same callbacks. Put actions in the body when they should scroll with the content. |
| `nested` | Use for a child Drawer rendered inside its parent. A header Back action can call `requestClose`. |
| `autoFocus` | Defaults to the first focusable control for ordinary sheets and to the dialog itself for protected forms. |
| `formProtection` | Provide `isDirty` to compare the current draft with its last saved state. Use `requestClose` for Cancel and call `close` after a successful save. The form owns submission and validation. Pass an optional `confirmation` with `title`, `backLabel`, and `discardLabel` to localize the confirmation. |

Put `data-vaul-no-drag` on interactive header controls that should own their pointer gestures.

## Anatomy

By default, a secondary [Button](Button.md) opens the Vaul modal. The portal contains the backdrop and sheet. The shell carries an external grip, the dialog title and optional description, a scrollable body with its header, and an optional footer outside the scrollport. Form protection can open a second sheet with Back and Don’t save actions. The default title is “Discard changes?” The configured title supplies both the visible heading and the accessible dialog name.

## Layout and geometry

The shell sits at the bottom center, fills the available width up to 512 px, and has an open height cap of `85dvh`. The body scrolls with its header. The grip stays attached to the shell, and the footer stays outside the scrolling body. Contents supply their own insets, including safe-area spacing when the host extends behind system UI.

The grip is centered above the top edge. Its visible dimensions use `--blank-spacing-32` by `--blank-spacing-4`, with `--blank-spacing-8` to the shell. The local drag target is 44 × 44 px.

## States and behavior

### Drag, scroll, and release

- Let Vaul own gesture tracking, downward dismissal, and settling. The body keeps its scroll behavior, including the handoff at the top. Users can drag from the grip while the body is scrolled.
- The [Blank Vaul patch](../../scripts/patch-vaul.mjs) lets upward pulls start from the grip or header. The pull meets resistance at the open position and reveals more of an overflowing body while space is available. The footer stays at the viewport bottom. Releasing an upward pull settles the shell and body together. Reversing downward in the same gesture can dismiss the sheet.
- The footer shadow appears above the actions while the body has scrollable overflow. The sheet uses Vaul's settle curve for the linked geometry. Reduced motion shortens the animation and transition durations.
- Closing a nested sheet restores the parent transform. The patch keeps this working when a Back action changes the child's open state directly. Review the patch when upgrading Vaul.

### Protected dismissal

| Case | Result |
| --- | --- |
| Clean draft, no form field focused | Swipe, Escape, backdrop press, and Cancel can close the sheet. |
| Clean draft, form field focused | Swipe, Escape, and backdrop press keep the sheet open and preserve field focus. Explicit Cancel can close it. |
| Unsaved changes | Swipe, Escape, backdrop press, or Cancel opens the discard confirmation. |
| Back or dismissal of the confirmation | Return to the form, preserve the draft, and restore focus. |
| Don’t save | Close both sheets. The draft should be discarded by the consuming form flow. |
| Successful save | Call `close` after the form submits successfully. |

## Token assignments

| Part | Assignment |
| --- | --- |
| Backdrop and shell | `--blank-color-layer-scrim` for the backdrop. `--blank-color-layer-floating`, Content Primary, and Elevation XXL for the shell. |
| Corners | Radius XXXL at the top with [shared corner smoothing](../foundations.md#surfaces-corners-and-elevation). |
| Grip | Radius Full, Static Content White, and `--blank-opacity-50`. |
| Footer and nested surfaces | Use Floating for the footer composition, an upward-clipped Elevation XL shadow for overflow, and Island Floating for filled regions inside the sheet. |

## Accessibility

Provide an accessible dialog title and name the trigger. Use `description` when a short announcement adds context. The grip is decorative. Provide a visible action that can close the sheet by keyboard. Verify modal focus containment, initial focus, return to the trigger, and focus restoration when a nested sheet or discard confirmation closes.

## Verification

Review the [Drawer story](../../src/components/Drawer/Drawer.stories.tsx) in Light and Dark.

- Open each example and check the dialog name and initial focus. Dismiss with
  the action, Escape, or the backdrop after clearing form focus and check
  focus returns to the trigger.
- Open Nested drawer, then View delivery address. Press Back in the second
  header and check that the first sheet returns to its original size and
  position without another tap. Check that focus returns to View delivery
  address. Repeat with Escape and a downward swipe.
- Check that Message and both list examples render an `h2` with Heading S
  and a 4 px gap before the description.
- Check that short content fits without scrolling. Scroll the long list to
  the end and check the header leaves the viewport while the grip and
  ButtonGroup stay in place. Pull down from the grip with the list still
  scrolled. Start a scroll over the header and check the first and last rows.
- In both themes, check that the sheet and footer match the bottom-pinned ButtonGroup surface
  (Floating). Check that a filled region inside the sheet uses Island Floating.
  Verify the upward
  footer shadow appears only with overflow and never beneath the buttons
  while pulling upward. Resize the viewport to add and remove overflow.
- In the expanded short list, check that the supplied header starts
  at the panel’s top edge, with 20 px of vertical and 24 px of horizontal
  padding in Heading. Check the grip is
  centered 8 px above the sheet edge and moves with the shell when dragged.
- Open Long list and check focus starts on the dialog. Swipe down from the
  grip immediately and check that the untouched drawer closes.
- Toggle a city, press Cancel, then choose Don’t save. Reopen to check the
  draft was discarded. Repeat with Back, then Apply, and check the selection
  is retained.
- Open Избранные города on the Drawer page, change a city and press Отмена. Compare the visible heading and accessible dialog name, then check the Вернуться and Не сохранять actions. Verify that returning preserves the draft and discarding clears it.
- In Edit profile, check that focus starts on the dialog and that the
  form actions scroll with the fields. Try saving an invalid email, then correct it and save
  with Enter. Reopen to check the saved value.
- Focus a clean field and try Escape, backdrop press, and a downward swipe
  from the header. Check that the drawer remains open and focus stays put.
  Edit a field or change a collection preference and repeat. Check that
  Back, Escape, and the confirmation backdrop preserve the draft. Check that
  Back uses Secondary and Don’t save uses Danger. Verify that Don’t save
  returns focus to the trigger and discards the draft.
- Pull directly up from the handle, title, and empty header space
  on Edit profile and Long list. While holding, verify the body reveals
  more content and the Long list footer stays at the bottom. Release
  and check the sheet returns to its open position. Start another upward
  pull, then reverse downward and dismiss in the same gesture.
- Check the surface and handle in both themes. Repeat gesture and viewport
  checks in Safari on a physical iPhone.

[React implementation](../../src/components/Drawer/Drawer.tsx) · [Styles](../../src/components/Drawer/Drawer.css) · [Vaul API](https://docs.vaul.emilkowal.ski/api) · [Emil Kowalski on building Vaul](https://emilkowal.ski/ui/building-a-drawer-component)
