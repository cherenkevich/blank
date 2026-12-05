import { useId } from 'react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { NavigationChevron } from '../Icon/NavigationChevron'
import { Badge } from '../Badge/Badge'
import type { BadgeMarkerProps } from '../Badge/Badge'
import { Separator } from '../Separator/Separator'
import type { SeparatorVariant } from '../Separator/Separator'
import { pressFeedback } from '../shared/press-feedback'
import './ListItem.css'

type TextColumn = {
  primary: string
  primaryPath?: boolean
  primaryIcon?: ReactNode
  indicator?: BadgeMarkerProps
  secondary?: ReactNode
  secondaryIcon?: ReactNode
  secondaryFirst?: boolean
}

type EndColumn = Omit<TextColumn, 'primary'> & { primary?: string }

type RowAction =
  | { href: string; onClick?: never; controlId?: never }
  | { href?: never; onClick: () => void; controlId?: never }
  | { href?: never; onClick?: never; controlId: string }

type BodySlots =
  | { topSlot?: ReactNode; bottomSlot?: never; bottomSlotIcon?: never }
  | { topSlot?: never; bottomSlot?: ReactNode; bottomSlotIcon?: ReactNode }

export type ListItemProps = TextColumn & BodySlots & {
  end?: EndColumn
  /** @default false */
  edgeToEdge?: boolean
  lead?: ReactNode
  secondLead?: ReactNode
  trail?: ReactNode
  /** @default 'compact' */
  layout?: 'default' | 'compact' | 'regular'
  action?: RowAction
  className?: string
  render?: (element: ReactElement<ComponentProps<'div'>>) => ReactNode
  renderAction?: (button: ReactElement<ComponentProps<'button'>>) => ReactNode
  /** @default action?.href !== undefined || action?.onClick !== undefined */
  hasChevron?: boolean
  /** @default false */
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

function Column({ primary, primaryPath, primaryIcon, indicator, secondary, secondaryIcon, secondaryFirst, topSlot, bottomSlot, bottomSlotIcon, id, end }: EndColumn & BodySlots & {
  id?: string
  end?: boolean
}) {
  const lastSlash = primaryPath ? primary?.lastIndexOf('/') ?? -1 : -1
  const prefixEnd = primary && lastSlash < primary.length - 1 ? lastSlash + 1 : 0
  const title = primary !== undefined && (
    <span className="blank-list-item__primary">
      {primaryIcon && <span className="blank-list-item__primary-icon">{primaryIcon}</span>}
      <span id={id} className="blank-list-item__primary-text">
        {prefixEnd > 0 && <span className="blank-list-item__primary-prefix">{primary.slice(0, prefixEnd)}</span>}
        {primary.slice(prefixEnd)}
      </span>
      {indicator && <Badge {...indicator} size={indicator.kind !== 'dot' ? 's' : indicator.size} />}
    </span>
  )
  const detail = (secondary || secondary === 0) && <SupportingText icon={secondaryIcon}>{secondary}</SupportingText>
  const hasTopSlot = Boolean(topSlot) || topSlot === 0
  const hasTopText = typeof topSlot === 'string' || typeof topSlot === 'number'
  const hasBottomText = typeof bottomSlot === 'string' || typeof bottomSlot === 'number'

  return (
    <div className={end ? 'blank-list-item__column blank-list-item__column--end' : 'blank-list-item__column blank-list-item__column--start'}>
      {hasTopSlot && (
        <div className="blank-list-item__slot blank-list-item__top">
          {hasTopText ? <span className="blank-list-item__eyebrow blank-text-accent">{topSlot}</span> : topSlot}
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

export function ListItem({
  primary, primaryPath, primaryIcon, indicator, secondary, secondaryIcon, secondaryFirst, end, edgeToEdge = false,
  lead, secondLead, trail, layout = 'compact', action, className, render, renderAction,
  hasChevron = action?.href !== undefined || action?.onClick !== undefined,
  separator = false,
  ...slots
}: ListItemProps) {
  const titleId = useId()
  const surface = {
    className: 'blank-list-item__action',
    ...pressFeedback,
  }

  const button = action?.onClick && (
    <button {...surface} aria-labelledby={titleId} type="button" onClick={action.onClick} />
  )

  const row = (
    <div className={className ? `blank-list-item ${className}` : 'blank-list-item'} data-layout={layout} data-edge-to-edge={edgeToEdge || undefined} data-action={action ? true : undefined}>
      {action?.href !== undefined && <a {...surface} aria-labelledby={titleId} href={action.href} />}
      {button && (renderAction ? renderAction(button) : button)}
      {action?.controlId && <label {...surface} htmlFor={action.controlId} />}
      {Boolean(lead) && <div className="blank-list-item__slot blank-list-item__lead">{lead}</div>}
      {Boolean(secondLead) && <div className="blank-list-item__slot blank-list-item__second-lead">{secondLead}</div>}
      <div className="blank-list-item__body">
        <Column
          id={titleId}
          primary={primary}
          primaryPath={primaryPath}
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
          position="bottom"
          variant={separator === true ? 'no-bleed' : separator}
        />
      )}
    </div>
  )

  return render ? render(row) : row
}
