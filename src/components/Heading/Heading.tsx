import type { ReactElement, ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { BadgeLabelProps, BadgeMarkerProps } from '../Badge/Badge'
import './Heading.css'

type HeadingBadge = Extract<BadgeLabelProps, { label: string }> & { size?: never; onClick?: never; dismiss?: never }
type HeadingDot = Extract<BadgeMarkerProps, { kind: 'dot' }> & { size?: never }

export type HeadingProps = {
  /** @default 'h1' */
  as?: 'h1' | 'h2' | 'h3'
  title: string | ReactElement
  description?: ReactNode
} & (
  | {
      compact: true
      size?: never
      badge?: HeadingBadge | HeadingDot
      descriptionIcon?: ReactNode
      toolbarStart?: ReactNode
      toolbarEnd?: ReactNode
    }
  | ({
      compact?: false
      size?: 's' | 'm' | 'l'
      badge?: HeadingBadge
      descriptionIcon?: never
    } & (
      | { toolbarStart?: never; toolbarEnd?: never }
      | { toolbarStart: NonNullable<ReactNode>; toolbarEnd?: ReactNode }
    ))
)

/**
 * @default size 'l'
 */
export function Heading({
  as: HeadingTag = 'h1', compact, size = 'l', title, description, descriptionIcon, badge, toolbarStart, toolbarEnd,
}: HeadingProps) {
  if (compact) {
    return (
      <header className="blank-heading blank-heading--compact">
        {toolbarStart && <div className="blank-heading__compact-start">{toolbarStart}</div>}
        <div className="blank-heading__compact-text">
          <HeadingTag className="blank-heading__title">
            {badge && <><Badge {...badge} size="xs" />{' '}</>}
            <span className="blank-heading__compact-label">{title}</span>
          </HeadingTag>
          {description && (
            <p className="blank-heading__description">
              {descriptionIcon && <span className="blank-heading__description-icon" aria-hidden="true">{descriptionIcon}</span>}
              <span className="blank-heading__compact-label">{description}</span>
            </p>
          )}
        </div>
        {toolbarEnd && <div className="blank-heading__compact-end">{toolbarEnd}</div>}
      </header>
    )
  }

  return (
    <header className="blank-heading" data-size={size}>
      {toolbarStart && (
        <div className="blank-heading__toolbar">
          <div className="blank-heading__toolbar-start">{toolbarStart}</div>
          {toolbarEnd && <div className="blank-heading__toolbar-end">{toolbarEnd}</div>}
        </div>
      )}
      <HeadingTag className="blank-heading__title">
        {badge ? (
          <>
            {typeof title === 'string' ? title.trimEnd() : title}{'\u00a0'}<span className="blank-heading__badge"><Badge {...badge} size="s" /></span>
          </>
        ) : title}
      </HeadingTag>
      {description && <p className="blank-heading__description">{description}</p>}
    </header>
  )
}
