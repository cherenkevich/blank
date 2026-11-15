import type { PointerEvent } from 'react'

function startPress(event: PointerEvent<HTMLElement>) {
  if (!event.isPrimary || event.button !== 0) return
  const surface = event.currentTarget
  if (surface instanceof HTMLLabelElement && surface.control?.matches(':disabled')) return
  surface.dataset.pressed = 'true'
}

function endPress(event: PointerEvent<HTMLElement>) {
  if (event.isPrimary) delete event.currentTarget.dataset.pressed
}

export const pressFeedback = {
  onPointerDown: startPress,
  onPointerUp: endPress,
  onPointerCancel: endPress,
  onPointerLeave: endPress,
  onLostPointerCapture: endPress,
}
