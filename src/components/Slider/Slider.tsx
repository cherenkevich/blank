import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ComponentPropsWithoutRef, PointerEvent } from 'react'
import { dragCompression } from '../shared/drag-compression'
import { useHorizontalDrag } from '../shared/use-horizontal-drag'
import '../shared/touch-target.css'
import './Slider.css'

export type SliderProps = Omit<ComponentPropsWithoutRef<'input'>,
  'type' | 'size' | 'min' | 'max' | 'step' | 'value' | 'defaultValue' | 'onChange' | 'children'
> & {
  label: string
  /** @default 'm' */
  size?: 'xs' | 's' | 'm' | 'l'
  /** @default 0 */
  min?: number
  /** @default 100 */
  max?: number
  /** @default 1 */
  step?: number
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  onValueCommit?: (value: number) => void
  formatValue?: (value: number) => string
  /** @default true */
  editable?: boolean
  /** @default true */
  snapOnClick?: boolean
  /** @default true */
  ticks?: boolean
  invalid?: boolean
}

type Drag = {
  pointerId: number
  grabbed: boolean
  left: number
  width: number
  rtl: boolean
  moved: boolean
  before: number
}

function getRoundMarks(min: number, max: number, step: number, normalize: (value: number) => number) {
  const span = max - min
  if (!Number.isFinite(span) || span <= 0) return []

  const decade = 10 ** Math.floor(Math.log10(span) + 1e-12)
  const intervals = [decade / 10, decade, decade / 5, decade / 2, decade * 2, decade * 5]
  for (const interval of intervals) {
    const sections = span / interval
    if (sections > 10 + 1e-9 || sections < 1 || interval < step) continue
    if (interval === decade && sections < 4 - 1e-9) continue

    const first = Math.ceil(min / interval)
    const marks: number[] = []
    for (let offset = 0; offset <= Math.ceil(sections); offset++) {
      const candidate = (first + offset) * interval
      const mark = normalize(candidate)
      if (mark > min && mark < max && Math.abs(mark - candidate) / step < 1e-7
        && mark !== marks[marks.length - 1]) marks.push(mark)
    }
    if (marks.length) return marks
  }
  return []
}

/**
 * @default aria-invalid invalid || undefined
 * @nativeHandled className aria-valuetext
 */
export function Slider({
  label, size = 'm', min: requestedMin = 0, max: requestedMax = 100, step: requestedStep = 1,
  value, defaultValue, onValueChange, onValueCommit, formatValue,
  editable = true, snapOnClick = true, ticks = true, invalid,
  disabled, id: suppliedId, className, 'aria-invalid': ariaInvalid = invalid || undefined,
  ...inputProps
}: SliderProps) {
  const generatedId = useId()
  const id = suppliedId ?? generatedId
  const min = Number.isFinite(requestedMin) ? requestedMin : 0
  const max = Number.isFinite(requestedMax) ? Math.max(min, requestedMax) : min + 100
  const step = Number.isFinite(requestedStep) && requestedStep > 0 ? requestedStep : 1
  const unavailable = disabled || max === min
  const normalize = useCallback((number: number) => {
    const steps = Math.max(0, Math.floor((max - min) / step + 1e-9))
    const index = Math.min(steps, Math.max(0, Math.round(((Number.isFinite(number) ? number : min) - min) / step)))
    return Number((min + index * step).toPrecision(12))
  }, [min, max, step])
  const marks = useMemo(() => getRoundMarks(min, max, step, normalize), [min, max, step, normalize])
  const markRatios = useMemo(() => marks.map(mark => (mark - min) / (max - min)), [marks, min, max])
  const [internalValue, setInternalValue] = useState(() => normalize(defaultValue ?? min + (max - min) / 2))
  const current = normalize(value ?? internalValue)
  const live = useRef(current)
  const visual = useRef(current)
  const root = useRef<HTMLDivElement>(null)
  const horizontalDrag = useHorizontalDrag(root)
  const range = useRef<HTMLInputElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const handle = useRef<HTMLSpanElement>(null)
  const labelNode = useRef<HTMLSpanElement>(null)
  const tickNodes = useRef<HTMLSpanElement>(null)
  const valueNode = useRef<HTMLButtonElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const editor = useRef<HTMLInputElement>(null)
  const drag = useRef<Drag | null>(null)
  const animation = useRef(0)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const cancelEdit = useRef(false)
  const finishedEditing = useRef(false)
  const display = (number: number) => formatValue?.(number) ?? String(number)
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  // Visual updates bypass React during a drag. The native range remains the form
  // value and accessibility source; callbacks expose the same rounded value.
  const paint = useCallback((number: number) => {
    visual.current = number
    const track = root.current
    const thumb = handle.current
    if (!track || !thumb) return

    // Read geometry before changing fill, transform, or visibility for this frame.
    const { left } = track.getBoundingClientRect()
    const width = track.clientWidth
    const handleWidth = thumb.offsetWidth
    const rtl = getComputedStyle(track).direction === 'rtl'
    const textBounds = [labelNode.current?.getBoundingClientRect(), valueNode.current?.getBoundingClientRect()]
    const overlapsText = (x: number) => textBounds.some(rect => rect && x >= rect.left - 8 && x <= rect.right + 8)

    const ratio = max > min ? Math.min(1, Math.max(0, (number - min) / (max - min))) : 0
    // The fill ends at the outer edge of the square drag target.
    if (fill.current) fill.current.style.insetInlineEnd = `calc((100% - ${thumb.offsetWidth}px) * ${1 - ratio})`
    thumb.style.insetInlineStart = `${ratio * 100}%`
    thumb.style.transform = `translateX(${(rtl ? ratio : -ratio) * 100}%)`
    if (tickNodes.current) tickNodes.current.style.insetInline = `${handleWidth / 2}px`
    tickNodes.current?.childNodes.forEach((node, index) => {
      const tick = node as HTMLElement
      const ratio = markRatios[index]
      const tickX = left + handleWidth / 2 + (width - handleWidth) * (rtl ? 1 - ratio : ratio)
      const visibility = overlapsText(tickX) ? 'hidden' : ''
      if (tick.style.visibility !== visibility) tick.style.visibility = visibility
    })
  }, [min, max, markRatios])

  function stopAnimation() {
    cancelAnimationFrame(animation.current)
    animation.current = 0
  }

  function moveTo(target: number, animate: boolean) {
    stopAnimation()
    if (!animate || reducedMotion()) { paint(target); return }
    let position = visual.current
    let velocity = 0
    let previous = performance.now()
    const start = previous
    function frame(now: number) {
      const dt = Math.min((now - previous) / 1000, 1 / 30)
      previous = now
      // Critical damping (2 * sqrt(100)) removes click overshoot.
      // Two stable simulation steps per frame play the same spring at 2× speed.
      for (let step = 0; step < 2; step++) {
        velocity += ((target - position) * 100 - velocity * 20) * dt
        position += velocity * dt
      }
      paint(position)
      const tolerance = Math.max(step / 100, (max - min) / 10000)
      if ((Math.abs(target - position) < tolerance && Math.abs(velocity) < tolerance) || now - start > 600) {
        paint(target)
        animation.current = 0
      } else animation.current = requestAnimationFrame(frame)
    }
    animation.current = requestAnimationFrame(frame)
  }

  function update(number: number, animate = false) {
    const next = normalize(number)
    const changed = next !== live.current
    live.current = next
    if (range.current) {
      range.current.value = String(next)
      range.current.setAttribute('aria-valuetext', display(next))
    }
    if (valueNode.current) valueNode.current.textContent = display(next)
    moveTo(next, animate)
    if (changed) onValueChange?.(next)
  }

  function commit() {
    // Also reconcile a controlled value if its owner rejects an adjustment.
    setInternalValue(live.current)
    onValueCommit?.(live.current)
  }

  function beginEdit() {
    if (unavailable || !editable) return
    finishedEditing.current = false
    setDraft(String(live.current))
    setEditing(true)
  }

  useLayoutEffect(() => {
    if (!drag.current && current !== live.current) {
      live.current = current
      if (range.current) {
        range.current.value = String(current)
        range.current.setAttribute('aria-valuetext', display(current))
      }
      stopAnimation()
      paint(current)
    }
    if (valueNode.current) valueNode.current.textContent = display(live.current)
  })

  useLayoutEffect(() => {
    if (!root.current) return
    paint(live.current)
    const observer = new ResizeObserver(() => paint(visual.current))
    observer.observe(root.current)
    if (labelNode.current) observer.observe(labelNode.current)
    if (valueNode.current) observer.observe(valueNode.current)
    return () => { observer.disconnect(); stopAnimation() }
  }, [min, max, size, editing, ticks, paint])

  useLayoutEffect(() => {
    if (editing) { editor.current?.focus(); editor.current?.select() }
  }, [editing])

  useLayoutEffect(() => {
    if (!unavailable) return
    drag.current = null
    stopAnimation()
    if (root.current) delete root.current.dataset.dragging
    if (root.current) delete root.current.dataset.pressed
    if (surface.current) surface.current.style.transform = ''
  }, [unavailable])

  useLayoutEffect(() => {
    const form = range.current?.form
    if (!form || value !== undefined) return
    const reset = () => {
      setEditing(false)
      live.current = normalize(defaultValue ?? min + (max - min) / 2)
      setInternalValue(live.current)
      stopAnimation()
      paint(live.current)
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [value, defaultValue, min, max, step, normalize, paint, inputProps.form])

  function position(clientX: number, gesture: Drag) {
    const ratio = (clientX - gesture.left) / gesture.width
    return min + (gesture.rtl ? 1 - ratio : ratio) * (max - min)
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (unavailable || editing || !event.isPrimary || event.button !== 0) return
    event.currentTarget.dataset.pointerFocus = 'true'
    event.currentTarget.dataset.pressed = 'true'
    if (event.pointerType !== 'touch') event.preventDefault()
    horizontalDrag.start(event)
    stopAnimation()
    const bounds = event.currentTarget.getBoundingClientRect()
    const thumb = handle.current!.getBoundingClientRect()
    const grabbed = event.clientX >= thumb.left && event.clientX <= thumb.right
    drag.current = {
      pointerId: event.pointerId, grabbed,
      left: bounds.left + (grabbed ? event.clientX - thumb.left : thumb.width / 2),
      width: Math.max(1, bounds.width - thumb.width),
      rtl: getComputedStyle(event.currentTarget).direction === 'rtl',
      moved: false, before: live.current,
    }
    range.current?.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || event.pointerId !== gesture.pointerId) return
    if (!horizontalDrag.move(event)) return
    gesture.moved = true
    event.currentTarget.dataset.dragging = 'true'
    update(position(event.clientX, gesture))
    if (!surface.current || reducedMotion()) return
    const overshoot = event.clientX < gesture.left ? event.clientX - gesture.left
      : event.clientX > gesture.left + gesture.width ? event.clientX - gesture.left - gesture.width : 0
    const distance = Math.max(0, Math.abs(overshoot) - 8)
    const stretch = dragCompression(distance) / 4
    surface.current.style.transformOrigin = overshoot < 0 ? 'right center' : 'left center'
    surface.current.style.transform = `scaleX(${1 + stretch})`
  }

  function endDrag(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const gesture = drag.current
    if (!gesture || gesture.pointerId !== event.pointerId) return
    cancelled ||= horizontalDrag.scrolling()
    horizontalDrag.end()
    drag.current = null
    delete event.currentTarget.dataset.dragging
    delete event.currentTarget.dataset.pressed
    if (surface.current) surface.current.style.transform = ''
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (cancelled) {
      if (gesture.moved) { update(gesture.before); commit() }
      return
    }
    if (!gesture.moved && gesture.grabbed) return
    if (!gesture.moved) {
      let next = position(event.clientX, gesture)
      if (snapOnClick && marks.length) {
        next = [...marks, normalize(max)].reduce((closest, mark) =>
          Math.abs(mark - next) <= Math.abs(closest - next) ? mark : closest, min)
      }
      update(next, true)
    }
    commit()
  }

  function finishEdit() {
    if (finishedEditing.current) return
    finishedEditing.current = true
    if (!unavailable && !cancelEdit.current && draft.trim()) {
      const next = Number(draft.trim().replace(',', '.'))
      if (Number.isFinite(next)) { update(next); commit() }
    }
    cancelEdit.current = false
    setEditing(false)
  }

  return (
    <div className={['blank-slider', (size === 'xs' || size === 's') && 'blank-touch-target', className].filter(Boolean).join(' ')} ref={root}
      data-size={size} data-disabled={unavailable || undefined} data-invalid={ariaInvalid && ariaInvalid !== 'false' || undefined}
      data-editing={editing || undefined} dir={inputProps.dir}
      onKeyDownCapture={event => { delete event.currentTarget.dataset.pointerFocus }}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) delete event.currentTarget.dataset.pointerFocus
      }}
      onPointerDown={startDrag} onPointerMove={moveDrag}
      onPointerUp={event => endDrag(event)} onPointerCancel={event => endDrag(event, true)}
      onLostPointerCapture={event => endDrag(event, true)}>
      <div className="blank-slider__surface" ref={surface} aria-hidden="true">
        <span className="blank-slider__fill" ref={fill} />
        {ticks && <span className="blank-slider__ticks" ref={tickNodes}>{markRatios.map((ratio, index) => <span key={marks[index]} style={{ insetInlineStart: `${ratio * 100}%` }} />)}</span>}
        <span className="blank-slider__handle" ref={handle}><span /></span>
      </div>
      <input {...inputProps} ref={range} id={id} className="blank-slider__range" type="range"
        min={min} max={max} step={step} defaultValue={current} disabled={unavailable}
        aria-label={inputProps['aria-label'] ?? label} aria-invalid={ariaInvalid} aria-valuetext={display(current)}
        onChange={event => { update(event.currentTarget.valueAsNumber); commit() }}
        onKeyDown={event => {
          inputProps.onKeyDown?.(event)
          if (!event.defaultPrevented && editable && (event.key === 'Enter' || event.key === 'F2')) {
            event.preventDefault(); beginEdit()
          }
        }} />
      <div className="blank-slider__content">
        <span className="blank-slider__label" aria-hidden="true"><span ref={labelNode}>{label}</span></span>
        {editing ? <input ref={editor} className="blank-slider__editor" type="text" inputMode="decimal" enterKeyHint="done" disabled={unavailable}
          aria-label={`Edit ${label}`} value={draft} autoComplete="off" spellCheck={false}
          onChange={event => setDraft(event.currentTarget.value)} onBlur={finishEdit}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Enter' || event.key === 'Escape') {
              event.preventDefault()
              cancelEdit.current = event.key === 'Escape'
              finishEdit()
              range.current?.focus({ preventScroll: true })
            }
          }} />
          : <button className="blank-slider__value" type="button" ref={valueNode}
            disabled={unavailable || !editable} aria-label={`Edit ${label}: ${display(current)}`}
            onClick={event => {
              if (event.detail === 0 && !root.current?.hasAttribute('data-pointer-focus')) beginEdit()
            }}>
            {display(current)}
          </button>}
      </div>
    </div>
  )
}
