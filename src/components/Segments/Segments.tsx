import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { Indicator } from '../Indicator/Indicator'
import type { IndicatorProps } from '../Indicator/Indicator'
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
  const highlight = useRef<HTMLSpanElement>(null)
  const animateSelection = useRef(false)
  const selectedValue = selected?.value

  useLayoutEffect(() => {
    const group = track.current
    const plate = highlight.current
    const tab = group?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
    const shouldAnimate = animateSelection.current
    animateSelection.current = false
    if (!group || !plate || !tab) return

    function place(animate: boolean) {
      if (!plate || !tab) return
      const before = plate.getBoundingClientRect()
      const wasVisible = before.width > 0 && !plate.hidden
      plate.getAnimations().forEach(animation => animation.cancel())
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

    place(shouldAnimate)
    const observer = new ResizeObserver(() => {
      if (plate.offsetLeft !== tab.offsetLeft || plate.offsetTop !== tab.offsetTop ||
          plate.offsetWidth !== tab.offsetWidth || plate.offsetHeight !== tab.offsetHeight) {
        place(false)
      }
    })
    observer.observe(group)
    group.querySelectorAll('[role="tab"]').forEach(button => observer.observe(button))
    return () => observer.disconnect()
  }, [iconOnly, items, layout, selectedValue, size])

  function select(item: Segment, event: MouseEvent<HTMLButtonElement>) {
    if (item === selected) return
    animateSelection.current = event.detail > 0
    if (value === undefined) setInternalValue(item.value)
    onValueChange?.(item.value)
  }

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="tab"]:enabled'))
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
    tabs[(next + tabs.length) % tabs.length].focus()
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
              onClick={event => select(item, event)}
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
