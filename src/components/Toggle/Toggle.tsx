import { useLayoutEffect, useRef } from 'react'
import type { ComponentPropsWithoutRef, PointerEvent } from 'react'
import { dragCompression } from '../shared/drag-compression'
import { useHorizontalDrag } from '../shared/use-horizontal-drag'
import './Toggle.css'

type ToggleInputProps = Pick<ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'disabled' | 'onChange' | 'aria-describedby'
>

export type ToggleProps = ToggleInputProps & {
  /** @default 'm' */
  size?: 's' | 'm'
} & (
  | { label: string; 'aria-label'?: never }
  | { label?: never; 'aria-label': string }
)

/** @nativeForwarded aria-label */
export function Toggle({ label, size = 'm', disabled, ...inputProps }: ToggleProps) {
  const trackRef = useRef<HTMLSpanElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const horizontalDrag = useHorizontalDrag(inputRef)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const gesture = useRef<{ id: number; x: number; start: number; travel: number; width: number; direction: number; position: number; dragging: boolean } | null>(null)
  const suppressClick = useRef(false)
  const pendingRelease = useRef<number | null>(null)

  function clearDragStyles() {
    thumbRef.current?.style.removeProperty('transform')
    trackRef.current?.removeAttribute('data-dragging')
  }

  useLayoutEffect(() => {
    if (!disabled) return
    gesture.current = null
    if (pendingRelease.current !== null) {
      cancelAnimationFrame(pendingRelease.current)
      pendingRelease.current = null
    }
    clearDragStyles()
  }, [disabled])

  function startDrag(event: PointerEvent<HTMLInputElement>) {
    suppressClick.current = false
    const track = trackRef.current
    const thumb = thumbRef.current
    if (event.currentTarget.matches(':disabled') || !event.isPrimary || event.button !== 0 || !track || !thumb) return
    if (pendingRelease.current !== null) {
      cancelAnimationFrame(pendingRelease.current)
      pendingRelease.current = null
      clearDragStyles()
    }

    const style = getComputedStyle(track)
    const width = thumb.offsetWidth
    const travel = track.clientWidth - width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    if (travel <= 0) return
    horizontalDrag.start(event)
    const start = event.currentTarget.checked ? travel : 0
    gesture.current = {
      id: event.pointerId, x: event.clientX, start, travel, width,
      direction: style.direction === 'rtl' ? -1 : 1, position: start, dragging: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLInputElement>) {
    const drag = gesture.current
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!drag || drag.id !== event.pointerId || !track || !thumb) return
    if (!horizontalDrag.move(event)) return
    const dx = event.clientX - drag.x

    if (!drag.dragging) {
      if (Math.abs(dx) < 4) return
      drag.dragging = true
    }

    const desiredPosition = drag.start + dx * drag.direction
    drag.position = Math.max(0, Math.min(drag.travel, desiredPosition))
    const overshoot = desiredPosition - drag.position
    const compression = dragCompression(overshoot)
    const offset = drag.position * drag.direction + (overshoot * drag.direction > 0 ? drag.width * compression : 0)
    track.dataset.dragging = drag.position >= drag.travel / 2 ? 'on' : 'off'
    thumb.style.transform = `translateX(${offset}px) scaleX(${1 - compression})`
  }

  function endDrag(event: PointerEvent<HTMLInputElement>, commit: boolean) {
    const drag = gesture.current
    if (!drag || drag.id !== event.pointerId) return
    if (commit && drag.dragging) moveDrag(event)
    horizontalDrag.end()
    gesture.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (!drag.dragging) return

    suppressClick.current = true

    const thumb = thumbRef.current
    const before = !matchMedia('(prefers-reduced-motion: reduce)').matches
      ? thumb?.getBoundingClientRect()
      : undefined
    const input = event.currentTarget
    const checked = drag.position >= drag.travel / 2
    if (commit && checked !== input.checked) input.click()

    if (!before || !thumb) {
      // Keep the drag geometry through the native click and its default action.
      pendingRelease.current = requestAnimationFrame(() => {
        pendingRelease.current = null
        clearDragStyles()
      })
      return
    }

    // Move the layout anchor first, then settle from the last dragged geometry.
    thumb.style.transitionProperty = 'none'
    clearDragStyles()
    const after = thumb.getBoundingClientRect()
    if (after.width) {
      thumb.style.transform = `translateX(${before.left - after.left}px) scaleX(${before.width / after.width})`
      thumb.getBoundingClientRect()
    }
    thumb.style.removeProperty('transition-property')
    thumb.style.removeProperty('transform')
  }

  return (
    <label className="blank-toggle" data-size={size}>
      <span className="blank-toggle__control">
        <input
          {...inputProps}
          ref={inputRef}
          className="blank-toggle__input"
          type="checkbox"
          role="switch"
          disabled={disabled}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={event => endDrag(event, true)}
          onPointerCancel={event => endDrag(event, false)}
          onLostPointerCapture={event => endDrag(event, false)}
          onClickCapture={event => {
            if (suppressClick.current && event.detail > 0) {
              suppressClick.current = false
              event.preventDefault()
              event.stopPropagation()
            }
          }}
        />
        <span ref={trackRef} className="blank-toggle__track" aria-hidden="true">
          <span ref={thumbRef} className="blank-toggle__thumb" />
        </span>
      </span>
      {label && <span className="blank-toggle__label">{label}</span>}
    </label>
  )
}
