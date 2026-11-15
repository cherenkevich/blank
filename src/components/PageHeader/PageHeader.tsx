import type { ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { BadgeLabelProps } from '../Badge/Badge'
import './PageHeader.css'

export type PageHeaderProps = {
  as?: 'h1' | 'h2' | 'h3'
  size?: 's' | 'm' | 'l'
  title: string
  description?: string
  badge?: Extract<BadgeLabelProps, { label: string }> & { size?: never; onClick?: never; dismiss?: never }
} & (
  | { toolbarStart?: never; toolbarEnd?: never }
  | { toolbarStart: NonNullable<ReactNode>; toolbarEnd?: ReactNode }
)

const badgeSizes = { l: 'xl', m: 'm', s: 's' } as const

export function PageHeader({
  as: Heading = 'h1', size = 'l', title, description, badge, toolbarStart, toolbarEnd,
}: PageHeaderProps) {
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
            {title.trimEnd()}{'\u00a0'}<span className="blank-page-header__badge"><Badge {...badge} size={badgeSizes[size]} /></span>
          </>
        ) : title}
      </Heading>
      {description && <p className="blank-page-header__description">{description}</p>}
    </header>
  )
}
