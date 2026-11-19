import type { ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { BadgeLabelProps, BadgeMarkerProps } from '../Badge/Badge'
import './PageHeader.css'

type PageHeaderBadge = Extract<BadgeLabelProps, { label: string }> & { size?: never; onClick?: never; dismiss?: never }
type PageHeaderDot = Extract<BadgeMarkerProps, { kind: 'dot' }> & { size?: never }

export type PageHeaderProps = {
  as?: 'h1' | 'h2' | 'h3'
  title: string
  description?: string
} & (
  | {
      compact: true
      size?: never
      badge?: PageHeaderBadge | PageHeaderDot
      descriptionIcon?: ReactNode
      toolbarStart?: ReactNode
      toolbarEnd?: ReactNode
    }
  | ({
      compact?: false
      size?: 's' | 'm' | 'l'
      badge?: PageHeaderBadge
      descriptionIcon?: never
    } & (
      | { toolbarStart?: never; toolbarEnd?: never }
      | { toolbarStart: NonNullable<ReactNode>; toolbarEnd?: ReactNode }
    ))
)

export function PageHeader({
  as: Heading = 'h1', compact, size = 'l', title, description, descriptionIcon, badge, toolbarStart, toolbarEnd,
}: PageHeaderProps) {
  if (compact) {
    return (
      <header className="blank-page-header blank-page-header--compact">
        {toolbarStart && <div className="blank-page-header__compact-start">{toolbarStart}</div>}
        <div className="blank-page-header__compact-text">
          <Heading className="blank-page-header__title">
            {badge && <><Badge {...badge} size="xs" />{' '}</>}
            <span className="blank-page-header__compact-label">{title}</span>
          </Heading>
          {description && (
            <p className="blank-page-header__description">
              {descriptionIcon && <span className="blank-page-header__description-icon" aria-hidden="true">{descriptionIcon}</span>}
              <span className="blank-page-header__compact-label">{description}</span>
            </p>
          )}
        </div>
        {toolbarEnd && <div className="blank-page-header__compact-end">{toolbarEnd}</div>}
      </header>
    )
  }

  return (
    <header className="blank-page-header" data-size={size}>
      {toolbarStart && (
        <div className="blank-page-header__toolbar">
          <div className="blank-page-header__toolbar-start">{toolbarStart}</div>
          {toolbarEnd && <div className="blank-page-header__toolbar-end">{toolbarEnd}</div>}
        </div>
      )}
      <Heading className="blank-page-header__title">
        {badge ? (
          <>
            {title.trimEnd()}{'\u00a0'}<span className="blank-page-header__badge"><Badge {...badge} size="xs" /></span>
          </>
        ) : title}
      </Heading>
      {description && <p className="blank-page-header__description">{description}</p>}
    </header>
  )
}
