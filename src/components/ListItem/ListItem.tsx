import { useId } from 'react'
import type { ComponentProps, PointerEvent, ReactElement, ReactNode } from 'react'
import { NavigationChevron } from '../Icon/NavigationChevron'
import { Indicator } from '../Indicator/Indicator'
import type { IndicatorProps } from '../Indicator/Indicator'
import { Separator } from '../Separator/Separator'
import type { SeparatorVariant } from '../Separator/Separator'
import './ListItem.css'

type TextColumn = {
  primary: string
  primaryIcon?: ReactNode
  indicator?: IndicatorProps
  secondary?: string
  secondaryIcon?: ReactNode
  secondaryFirst?: boolean
}

type RowAction =
  | { href: string; onClick?: never; controlId?: never }
  | { href?: never; onClick: () => void; controlId?: never }
  | { href?: never; onClick?: never; controlId: string }

type BodySlots =
  | { topSlot?: ReactNode; bottomSlot?: never; bottomSlotIcon?: never }
  | { topSlot?: never; bottomSlot?: ReactNode; bottomSlotIcon?: ReactNode }

export type ListItemProps = TextColumn & BodySlots & {
  end?: TextColumn
  edgeToEdge?: boolean
  lead?: ReactNode
  secondLead?: ReactNode
  trail?: ReactNode
  layout?: 'default' | 'compact' | 'regular'
  action?: RowAction
  renderAction?: (button: ReactElement<ComponentProps<'button'>>) => ReactNode
  hasChevron?: boolean
  separator?: boolean | SeparatorVariant
}

function SupportingText({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <span className="blank-list-item__secondary">
      {icon && <span className="blank-list-item__secondary-icon" aria-hidden="true">{icon}</span>}
      {children}
    </span>
  )
}

function Column({ primary, primaryIcon, indicator, secondary, secondaryIcon, secondaryFirst, topSlot, bottomSlot, bottomSlotIcon, id, end }: TextColumn & BodySlots & {
  id?: string
  end?: boolean
}) {
  const title = (
    <span className="blank-list-item__primary">
      {primaryIcon && <span className="blank-list-item__primary-icon">{primaryIcon}</span>}
      <span id={id} className="blank-list-item__primary-text">{primary}</span>
      {indicator && <Indicator {...indicator} size={indicator.kind === 'text' ? 's' : indicator.size} />}
    </span>
  )
  const detail = secondary && <SupportingText icon={secondaryIcon}>{secondary}</SupportingText>
  const hasTopSlot = Boolean(topSlot) || topSlot === 0
  const hasTopText = typeof topSlot === 'string' || typeof topSlot === 'number'
  const hasBottomText = typeof bottomSlot === 'string' || typeof bottomSlot === 'number'

  return (
    <div className={end ? 'blank-list-item__column blank-list-item__column--end' : 'blank-list-item__column blank-list-item__column--start'}>
      {hasTopSlot && (
        <div className="blank-list-item__slot blank-list-item__top">
          {hasTopText ? <span className="blank-list-item__eyebrow">{topSlot}</span> : topSlot}
        </div>
      )}
      {secondaryFirst && detail}
      {title}
      {!secondaryFirst && detail}
      {!hasTopSlot && (bottomSlot || bottomSlot === 0) && (
        <div className="blank-list-item__slot blank-list-item__bottom">
          {hasBottomText ? <SupportingText icon={bottomSlotIcon}>{bottomSlot}</SupportingText> : bottomSlot}
        </div>
      )}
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
  primary, primaryIcon, indicator, secondary, secondaryIcon, secondaryFirst, end, edgeToEdge = false,
  lead, secondLead, trail, layout = 'compact', action, renderAction,
  hasChevron = action?.href !== undefined || action?.onClick !== undefined,
  separator = false,
  ...slots
}: ListItemProps) {
  const titleId = useId()
  const surface = {
    className: 'blank-list-item__action',
    onPointerDown: startPress,
    onPointerUp: endPress,
    onPointerCancel: endPress,
    onPointerLeave: endPress,
    onLostPointerCapture: endPress,
  }

  const button = action?.onClick && (
    <button {...surface} aria-labelledby={titleId} type="button" onClick={action.onClick} />
  )

  return (
    <div className="blank-list-item" data-layout={layout} data-edge-to-edge={edgeToEdge || undefined} data-action={action ? true : undefined}>
      {action?.href !== undefined && <a {...surface} aria-labelledby={titleId} href={action.href} />}
      {button && (renderAction ? renderAction(button) : button)}
      {action?.controlId && <label {...surface} htmlFor={action.controlId} />}
      {Boolean(lead) && <div className="blank-list-item__slot blank-list-item__lead">{lead}</div>}
      {Boolean(secondLead) && <div className="blank-list-item__slot blank-list-item__second-lead">{secondLead}</div>}
      <div className="blank-list-item__body">
        <Column
          id={titleId}
          primary={primary}
          primaryIcon={primaryIcon}
          indicator={indicator}
          secondary={secondary}
          secondaryIcon={secondaryIcon}
          secondaryFirst={secondaryFirst}
          {...slots}
        />
        {end && <Column {...end} end />}
      </div>
      {Boolean(trail) && <div className="blank-list-item__slot blank-list-item__trail">{trail}</div>}
      {hasChevron && (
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
