import { useRef } from 'react'
import type { ComponentPropsWithoutRef, PointerEvent } from 'react'
import './Toggle.css'

type ToggleInputProps = Pick<ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'disabled' | 'onChange' | 'aria-describedby'
>

export type ToggleProps = ToggleInputProps & {
  size?: 's' | 'm'
} & (
  | { label: string; 'aria-label'?: never }
  | { label?: never; 'aria-label': string }
)

export function Toggle({ label, size = 'm', ...inputProps }: ToggleProps) {
  const trackRef = useRef<HTMLSpanElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const gesture = useRef<{ id: number; x: number; y: number; start: number; travel: number; direction: number; position: number; dragging: boolean } | null>(null)
  const suppressClick = useRef(false)

  function startDrag(event: PointerEvent<HTMLInputElement>) {
    suppressClick.current = false
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!event.isPrimary || event.button !== 0 || !track || !thumb) return

    const style = getComputedStyle(track)
    const travel = track.clientWidth - thumb.offsetWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    if (travel <= 0) return
    const start = event.currentTarget.checked ? travel : 0
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, start, travel,
      direction: style.direction === 'rtl' ? -1 : 1, position: start, dragging: false,
    }
  }

  function moveDrag(event: PointerEvent<HTMLInputElement>) {
    const drag = gesture.current
    const track = trackRef.current
    if (!drag || drag.id !== event.pointerId || !track) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y

    if (!drag.dragging) {
      if (Math.abs(dy) > 4 && Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null
        return
      }
      if (Math.abs(dx) < 4 || Math.abs(dx) <= Math.abs(dy)) return
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.dragging = true
    }

    drag.position = Math.max(0, Math.min(drag.travel, drag.start + dx * drag.direction))
    track.dataset.dragging = drag.position >= drag.travel / 2 ? 'on' : 'off'
    track.style.setProperty('--toggle-drag-offset', `${drag.position * drag.direction}px`)
  }

  function endDrag(event: PointerEvent<HTMLInputElement>, commit: boolean) {
    const drag = gesture.current
    if (!drag || drag.id !== event.pointerId) return
    gesture.current = null
    if (!drag.dragging) return

    const track = trackRef.current
    track?.style.removeProperty('--toggle-drag-offset')
    track?.removeAttribute('data-dragging')
    suppressClick.current = true

    const input = event.currentTarget
    const checked = drag.position >= drag.travel / 2
    if (commit && checked !== input.checked) input.click()
  }

  return (
    <label className="blank-toggle" data-size={size}>
      <span className="blank-toggle__control">
        <input
          {...inputProps}
          className="blank-toggle__input"
          type="checkbox"
          role="switch"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={event => endDrag(event, true)}
          onPointerCancel={event => endDrag(event, false)}
          onLostPointerCapture={event => endDrag(event, false)}
          onPointerLeave={event => {
            if (!gesture.current?.dragging) endDrag(event, false)
          }}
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
