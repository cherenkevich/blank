import { useId, useRef } from 'react'
import type { MouseEvent, PointerEvent, ReactNode } from 'react'
import { NavigationChevron } from '../Icon/NavigationChevron'
import { Indicator } from '../Indicator/Indicator'
import type { IndicatorProps } from '../Indicator/Indicator'
import { Separator } from '../Separator/Separator'
import type { SeparatorVariant } from '../Separator/Separator'
import './ListItem.css'

type TextColumn = {
  primary: string
  indicator?: IndicatorProps
  secondary?: string
  secondaryFirst?: boolean
}

type RowAction =
  | { href: string; onClick?: never; controlId?: never }
  | { href?: never; onClick: () => void; controlId?: never }
  | { href?: never; onClick?: never; controlId: string }

export type ListItemProps = TextColumn & {
  end?: TextColumn
  edgeToEdge?: boolean
  lead?: ReactNode
  trail?: ReactNode
  layout?: 'compact' | 'regular'
  action?: RowAction
  separator?: boolean | SeparatorVariant
}

function Column({ primary, indicator, secondary, secondaryFirst, id, end, onClick }: TextColumn & {
  id?: string
  end?: boolean
  onClick?: (event: MouseEvent<HTMLDivElement>) => void
}) {
  const title = (
    <span className="blank-list-item__primary">
      <span id={id} className="blank-list-item__primary-text">{primary}</span>
      {indicator && <Indicator {...indicator} />}
    </span>
  )
  const detail = secondary && <span className="blank-list-item__secondary">{secondary}</span>

  return (
    <div className={end ? 'blank-list-item__column blank-list-item__column--end' : 'blank-list-item__column blank-list-item__column--start'} onClick={onClick}>
      {secondaryFirst && detail}
      {title}
      {!secondaryFirst && detail}
    </div>
  )
}

function startPress(event: PointerEvent<HTMLElement>) {
  if (!event.isPrimary || event.button !== 0) return
  const surface = event.currentTarget
  if (surface instanceof HTMLLabelElement && surface.control?.matches(':disabled')) return
  surface.dataset.pressed = 'true'
}

function endPress(event: PointerEvent<HTMLElement>) {
  if (event.isPrimary) delete event.currentTarget.dataset.pressed
}

export function ListItem({
  primary, indicator, secondary, secondaryFirst, end, edgeToEdge = false, lead, trail, layout = 'compact', action, separator = false,
}: ListItemProps) {
  const titleId = useId()
  const actionSurface = useRef<HTMLElement>(null)
  const surface = {
    className: 'blank-list-item__action',
    ref: (element: HTMLElement | null) => { actionSurface.current = element },
    onPointerDown: startPress,
    onPointerUp: endPress,
    onPointerCancel: endPress,
    onPointerLeave: endPress,
    onLostPointerCapture: endPress,
  }

  function activateFromText(event: MouseEvent<HTMLDivElement>) {
    const target = actionSurface.current
    if (!target || event.detail > 1) return

    const selection = event.currentTarget.ownerDocument.getSelection()
    if (selection && !selection.isCollapsed && selection.containsNode(event.currentTarget, true)) return

    event.stopPropagation()
    target.dispatchEvent(new MouseEvent('click', event.nativeEvent))
  }

  return (
    <div className="blank-list-item" data-layout={layout} data-edge-to-edge={edgeToEdge || undefined} data-action={action ? true : undefined}>
      {action?.href !== undefined && <a {...surface} aria-labelledby={titleId} href={action.href} />}
      {action?.onClick && <button {...surface} aria-labelledby={titleId} type="button" onClick={action.onClick} />}
      {action?.controlId && <label {...surface} htmlFor={action.controlId} />}
      {Boolean(lead) && <div className="blank-list-item__slot blank-list-item__lead">{lead}</div>}
      <div className="blank-list-item__body">
        <Column id={titleId} primary={primary} indicator={indicator} secondary={secondary} secondaryFirst={secondaryFirst} onClick={action && activateFromText} />
        {end && <Column {...end} end onClick={action && activateFromText} />}
      </div>
      {Boolean(trail) && <div className="blank-list-item__slot blank-list-item__trail">{trail}</div>}
      {(action?.href !== undefined || action?.onClick) && (
        <NavigationChevron className="blank-list-item__chevron" />
      )}
      {separator && (
        <Separator
          className={separator === true ? 'blank-list-item__separator blank-list-item__separator--body' : 'blank-list-item__separator'}
          variant={separator === true ? 'no-bleed' : separator}
        />
      )}
    </div>
  )
}
