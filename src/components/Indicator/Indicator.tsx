import mediumAction from './m-action-primary.svg'
import mediumAttention from './m-attention.svg'
import mediumNeutral from './m-neutral-primary.svg'
import smallAction from './s-action-primary.svg'
import smallAttention from './s-attention.svg'
import smallNeutral from './s-neutral-primary.svg'
import './Indicator.css'

const dots = {
  m: { attention: mediumAttention, 'action-primary': mediumAction, 'neutral-primary': mediumNeutral },
  s: { attention: smallAttention, 'action-primary': smallAction, 'neutral-primary': smallNeutral },
}

export type IndicatorProps = {
  value: number | 'dot' | 'hidden'
  size?: keyof typeof dots
  tone?: keyof typeof dots.m
  hasBorder?: boolean
  label?: string
}

export function Indicator({ value, size = 'm', tone = 'attention', hasBorder = false, label }: IndicatorProps) {
  const kind = typeof value === 'number' ? 'digit' : value

  return (
    <span
      className="blank-indicator"
      data-size={size}
      data-tone={tone}
      data-kind={kind}
      data-bordered={hasBorder || undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label && kind !== 'digit' ? true : undefined}
    >
      {kind === 'digit' && value}
      {kind === 'dot' && <img src={dots[size][tone]} alt="" />}
    </span>
  )
}
