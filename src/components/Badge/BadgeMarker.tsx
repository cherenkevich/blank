import type { CSSProperties } from 'react'
import './BadgeMarker.css'

export type BadgeMarkerProps = {
  /** @default 'm' */
  size?: 'xs' | 'xs-large' | 's' | 'm'
  /** @default 'attention' */
  tone?: 'attention' | 'action-primary' | 'neutral-primary' | 'positive'
  /** @default false */
  hasBorder?: boolean
  label?: string
  style?: CSSProperties
} & (
  | { kind: 'count'; value: string | number }
  | { kind: 'compact-label'; value: string }
  | { kind: 'dot'; value?: never }
)

export type EmbeddedBadgeMarkerProps = BadgeMarkerProps & { size?: 'xs' | 'xs-large' }

export function BadgeMarker({ kind, value, size: visualSize = 'm', tone = 'attention', hasBorder = false, label, style }: BadgeMarkerProps) {
  const isText = kind !== 'dot'
  const isCompact = visualSize === 'xs' || visualSize === 'xs-large'
  const accessibleLabel = label ?? (isCompact && isText ? String(value) : undefined)

  return (
    <span
      className="blank-badge-marker"
      data-size={visualSize}
      data-tone={tone}
      data-kind={isText ? 'text' : 'dot'}
      data-single-digit={(kind === 'count' && !isCompact && /^\p{Nd}$/u.test(String(value))) || undefined}
      data-bordered={hasBorder || undefined}
      style={style}
      role={accessibleLabel ? 'img' : undefined}
      aria-label={accessibleLabel}
      aria-hidden={!accessibleLabel && !isText ? true : undefined}
    >
      {isText && !isCompact && value}
    </span>
  )
}
