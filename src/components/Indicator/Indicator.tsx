import './Indicator.css'

export type IndicatorProps = {
  size?: 'xs' | 'xs-large' | 's' | 'm'
  tone?: 'attention' | 'action-primary' | 'neutral-primary'
  hasBorder?: boolean
  label?: string
} & (
  | { kind: 'text'; value: string | number }
  | { kind: 'dot' | 'hidden'; value?: never }
)

export function Indicator({ kind, value, size = 'm', tone = 'attention', hasBorder = false, label }: IndicatorProps) {
  const isText = kind === 'text'
  const visualSize = kind === 'hidden' && (size === 'm' || size === 's')
    ? (size === 'm' ? 'xs-large' : 'xs')
    : size
  const isCompact = visualSize === 'xs' || visualSize === 'xs-large'
  const accessibleLabel = label ?? (isCompact && isText ? String(value) : undefined)

  return (
    <span
      className="blank-indicator"
      data-size={visualSize}
      data-tone={tone}
      data-kind={isText ? 'text' : 'dot'}
      data-bordered={hasBorder || undefined}
      role={accessibleLabel ? 'img' : undefined}
      aria-label={accessibleLabel}
      aria-hidden={!accessibleLabel && !isText ? true : undefined}
    >
      {isText && !isCompact && value}
    </span>
  )
}
