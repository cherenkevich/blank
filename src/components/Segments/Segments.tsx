import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { Indicator } from '../Indicator/Indicator'
import type { IndicatorProps } from '../Indicator/Indicator'
import { dragCompression } from '../drag-compression'
import './Segments.css'

export type Segment = {
  value: string
  label: string
  subline?: string
  panel: ReactNode
  indicator?: IndicatorProps & { size?: never }
  disabled?: boolean
}

export type IconSegment = Omit<Segment, 'subline' | 'indicator'> & {
  icon: ReactNode
  subline?: never
  indicator?: never
}

export type SegmentsProps = {
  label: string
  size?: 'xs' | 's' | 'm' | 'l'
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
} & (
  | { iconOnly?: false; layout?: 'hug' | 'fill'; items: readonly Segment[] }
  | { iconOnly: true; layout?: 'hug'; items: readonly IconSegment[] }
)

const indicatorSizes = {
  xs: 'xs',
  s: 's',
  m: 'm',
  l: 'm',
} satisfies Record<NonNullable<SegmentsProps['size']>, IndicatorProps['size']>

type Drag = {
  pointerId: number
  startX: number
  startY: number
  scrollLeft: number
  tabs: HTMLButtonElement[]
  start: { offset: number; scale: number } | null
}

function enabledTabs(group: HTMLDivElement) {
  return Array.from(group.querySelectorAll<HTMLButtonElement>('button[role="tab"]:enabled'))
}

function tabCenter(tab: HTMLButtonElement) {
  return tab.offsetLeft + tab.offsetWidth / 2
}

function revealTab(group: HTMLDivElement, tab: HTMLButtonElement) {
  if (group.dataset.layout !== 'hug' || group.scrollWidth <= group.clientWidth) return
  const viewport = group.getBoundingClientRect()
  const target = tab.getBoundingClientRect()
  const left = target.left - viewport.left
  const right = target.right - viewport.right
  if (left < 0) group.scrollBy(left, 0)
  else if (right > 0) group.scrollBy(right, 0)
}

function trackBounds(group: HTMLDivElement, tabs: NodeListOf<HTMLButtonElement>) {
  const inset = parseFloat(getComputedStyle(group).paddingLeft)
  const first = tabs[0]
  const last = tabs[tabs.length - 1]
  const left = Math.min(first.offsetLeft, last.offsetLeft)
  const right = Math.max(first.offsetLeft + first.offsetWidth, last.offsetLeft + last.offsetWidth)
  return {
    left: Math.min(inset, left),
    right: Math.max(group.clientWidth - inset, right),
  }
}

function placeHighlight(plate: HTMLSpanElement, tab: HTMLButtonElement, animate: boolean) {
  const before = plate.getBoundingClientRect()
  const wasVisible = before.width > 0 && !plate.hidden
  plate.getAnimations().forEach(animation => animation.cancel())
  plate.style.removeProperty('transform')
  plate.style.left = `${tab.offsetLeft}px`
  plate.style.top = `${tab.offsetTop}px`
  plate.style.width = `${tab.offsetWidth}px`
  plate.style.height = `${tab.offsetHeight}px`
  plate.hidden = false

  if (!animate || !wasVisible || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const after = plate.getBoundingClientRect()
  if (!after.width) return
  plate.animate([
    { transform: `translateX(${before.left - after.left}px) scaleX(${before.width / after.width})` },
    { transform: 'translateX(0) scaleX(1)' },
  ], { duration: 160, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' })
}

export function Segments({
  label, items, size = 'm', iconOnly = false, layout: requestedLayout = 'hug', value, defaultValue, onValueChange,
}: SegmentsProps) {
  const id = useId()
  const layout = iconOnly ? 'hug' : requestedLayout
  const [internalValue, setInternalValue] = useState(defaultValue)
  const requestedValue = value ?? internalValue
  const selected = items.find(item => !item.disabled && item.value === requestedValue)
    ?? items.find(item => !item.disabled)

  const track = useRef<HTMLDivElement>(null)
  const bounds = useRef({ left: 0, right: 0 })
  const highlight = useRef<HTMLSpanElement>(null)
  const animateSelection = useRef(false)
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  const selectedValue = selected?.value

  useLayoutEffect(() => {
    const group = track.current
    const plate = highlight.current
    const tab = group?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
    const shouldAnimate = animateSelection.current
    animateSelection.current = false
    if (!group || !plate || !items.length) return

    drag.current = null
    if (tab) {
      revealTab(group, tab)
      placeHighlight(plate, tab, shouldAnimate)
    }
    const tabs = group.querySelectorAll<HTMLButtonElement>('button[role="tab"]')
    const updateLayout = () => {
      group.toggleAttribute('data-overflow', layout === 'hug' && group.scrollWidth > group.clientWidth)
      bounds.current = trackBounds(group, tabs)
      if (tab && !drag.current?.start && (plate.offsetLeft !== tab.offsetLeft || plate.offsetTop !== tab.offsetTop ||
          plate.offsetWidth !== tab.offsetWidth || plate.offsetHeight !== tab.offsetHeight)) {
        placeHighlight(plate, tab, false)
      }
    }
    updateLayout()
    const observer = new ResizeObserver(updateLayout)
    observer.observe(group)
    tabs.forEach(button => observer.observe(button))
    return () => observer.disconnect()
  }, [iconOnly, items, layout, selectedValue, size])

  function select(item: Segment, animate: boolean) {
    if (item === selected) return
    animateSelection.current = animate
    if (value === undefined) setInternalValue(item.value)
    onValueChange?.(item.value)
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    const group = event.currentTarget
    if (event.pointerType === 'touch' && group.hasAttribute('data-overflow')) return
    const tab = (event.target as Element).closest<HTMLButtonElement>('button[aria-selected="true"]:enabled')
    if (tab?.parentElement !== group) return
    const tabs = enabledTabs(group).sort((a, b) => a.offsetLeft - b.offsetLeft)
    if (tabs.length < 2) return

    drag.current = {
      pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      scrollLeft: group.scrollLeft, tabs, start: null,
    }
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    const plate = highlight.current
    if (!gesture || gesture.pointerId !== event.pointerId || !plate) return
    const group = event.currentTarget
    const dx = event.clientX - gesture.startX
    const dy = event.clientY - gesture.startY

    if (!gesture.start) {
      if (Math.abs(dy) > 4 && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null
        return
      }
      if (Math.abs(dx) < 4 || Math.abs(dx) <= Math.abs(dy)) return
      const before = plate.getBoundingClientRect()
      plate.getAnimations().forEach(animation => animation.cancel())
      const base = plate.getBoundingClientRect()
      gesture.start = { offset: before.left - base.left, scale: base.width ? before.width / base.width : 1 }
      group.setPointerCapture(event.pointerId)
      suppressClick.current = true
    }

    const offset = gesture.start.offset + dx + group.scrollLeft - gesture.scrollLeft
    const center = plate.offsetLeft + plate.offsetWidth * gesture.start.scale / 2 + offset
    const nextIndex = gesture.tabs.findIndex(tab => tabCenter(tab) >= center)
    const previous = gesture.tabs[nextIndex === -1 ? gesture.tabs.length - 1 : Math.max(0, nextIndex - 1)]
    const next = nextIndex === -1 ? previous : gesture.tabs[nextIndex]
    const progress = previous === next ? 0 : (center - tabCenter(previous)) / (tabCenter(next) - tabCenter(previous))
    const width = previous.offsetWidth + (next.offsetWidth - previous.offsetWidth) * progress

    const { left: minLeft, right: maxRight } = bounds.current
    const desiredLeft = center - width / 2
    const left = Math.max(minLeft, Math.min(maxRight - width, desiredLeft))
    const overshoot = desiredLeft - left
    const compression = width * dragCompression(overshoot)
    const compressedLeft = left + (overshoot > 0 ? compression : 0)
    plate.style.transform = `translateX(${compressedLeft - plate.offsetLeft}px) scaleX(${(width - compression) / plate.offsetWidth})`
    return progress <= 0.5 ? previous : next
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>, commit: boolean) {
    const gesture = drag.current
    if (!gesture || gesture.pointerId !== event.pointerId) return
    const destination = commit && gesture.start ? moveDrag(event) : undefined
    drag.current = null
    const plate = highlight.current
    if (!gesture.start || !plate) return

    const group = event.currentTarget
    const current = group.querySelector<HTMLButtonElement>('button[aria-selected="true"]')
    if (!current) return
    const target = destination ?? current
    const item = items.find((_, index) => target.id === `${id}-tab-${index}`)
    if (item && item !== selected) {
      if (group.contains(document.activeElement)) target.focus({ preventScroll: true })
      select(item, true)
      if (value === undefined) return
    }
    placeHighlight(plate, current, true)
  }

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const tabs = enabledTabs(event.currentTarget)
    const current = tabs.findIndex(tab => tab === event.target)
    if (current < 0) return

    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    let next: number
    switch (event.key) {
      case 'Home': next = 0; break
      case 'End': next = tabs.length - 1; break
      case 'ArrowLeft': next = current + (rtl ? 1 : -1); break
      case 'ArrowRight': next = current + (rtl ? -1 : 1); break
      default: return
    }
    event.preventDefault()
    const tab = tabs[(next + tabs.length) % tabs.length]
    tab.focus({ preventScroll: true })
    revealTab(event.currentTarget, tab)
  }

  if (items.length === 0) return null

  return (
    <>
      <div
        ref={track}
        className="blank-segments"
        role="tablist"
        aria-label={label}
        data-size={size}
        data-layout={layout}
        data-icon-only={iconOnly || undefined}
        onKeyDown={moveFocus}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={event => finishDrag(event, true)}
        onPointerCancel={event => finishDrag(event, false)}
        onLostPointerCapture={event => {
          if (event.target === event.currentTarget) finishDrag(event, false)
        }}
        onPointerLeave={event => {
          if (!drag.current?.start) finishDrag(event, false)
        }}
        onClickCapture={event => {
          if (!suppressClick.current || event.detail === 0) return
          suppressClick.current = false
          event.preventDefault()
          event.stopPropagation()
        }}
      >
        <span ref={highlight} className="blank-segments__highlight" aria-hidden="true" hidden={selectedValue === undefined} />
        {items.map((item, index) => {
          const subline = size === 'l' ? item.subline : undefined
          const indicator = item.indicator?.kind === 'hidden'
            ? { ...item.indicator, kind: 'dot' as const }
            : item.indicator
          const labelContent = (
            <>
              <span className="blank-segments__label">{item.label}</span>
              {!item.disabled && indicator && (
                <Indicator {...indicator} size={indicatorSizes[size]} />
              )}
            </>
          )

          return (
            <button
              key={item.value}
              className="blank-segments__tab"
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-panel-${index}`}
              aria-selected={item === selected}
              aria-label={iconOnly ? item.label : undefined}
              tabIndex={item === selected ? 0 : -1}
              disabled={item.disabled}
              onClick={event => select(item, event.detail > 0)}
            >
              {iconOnly && 'icon' in item ? (
                <span className="blank-segments__icon" aria-hidden="true">{item.icon}</span>
              ) : subline ? (
                <span className="blank-segments__text">
                  <span className="blank-segments__label-row">{labelContent}</span>
                  <span className="blank-segments__subline">{subline}</span>
                </span>
              ) : labelContent}
            </button>
          )
        })}
      </div>
      {items.map((item, index) => (
        <div
          key={item.value}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          tabIndex={item.panel == null ? undefined : 0}
          hidden={item !== selected}
        >
          {item.panel}
        </div>
      ))}
    </>
  )
}
