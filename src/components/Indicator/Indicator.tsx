import './Indicator.css'

export type IndicatorProps = {
  value: number | 'dot' | 'hidden'
  size?: 'xs' | 'xs-large' | 's' | 'm'
  tone?: 'attention' | 'action-primary' | 'neutral-primary'
  hasBorder?: boolean
  label?: string
}

export function Indicator({ value, size = 'm', tone = 'attention', hasBorder = false, label }: IndicatorProps) {
  const isDigit = typeof value === 'number'
  const visualSize = value === 'hidden' && (size === 'm' || size === 's')
    ? (size === 'm' ? 'xs-large' : 'xs')
    : size
  const isCompact = visualSize === 'xs' || visualSize === 'xs-large'
  const accessibleLabel = label ?? (isCompact && isDigit ? String(value) : undefined)

  return (
    <span
      className="blank-indicator"
      data-size={visualSize}
      data-tone={tone}
      data-kind={isDigit ? 'digit' : 'dot'}
      data-bordered={hasBorder || undefined}
      role={accessibleLabel ? 'img' : undefined}
      aria-label={accessibleLabel}
      aria-hidden={!accessibleLabel && !isDigit ? true : undefined}
    >
      {isDigit && !isCompact && (value > 99 ? '99+' : value)}
    </span>
  )
}
