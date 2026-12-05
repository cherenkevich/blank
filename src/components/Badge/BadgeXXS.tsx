import type { CSSProperties, ReactElement } from 'react'
import type { PaletteColor } from '../paletteColors'
import './Badge.css'

export type BadgeTone =
  | {
      /** @default 'default' */
      tone?: 'default' | 'filled' | 'light' | 'inverted' | 'always-inverted'
      color?: never
    }
  | { tone: 'colored'; color: PaletteColor }

export type BadgeXXSProps = BadgeTone & {
  kind?: 'label'
  size: 'xxs'
  icon: ReactElement
  accessibleLabel: string
  label?: never
  avatar?: never
  leadingIcon?: never
  trailingIcon?: never
  marker?: never
  dismiss?: never
  onClick?: never
}

export function BadgeXXS({ tone = 'default', color, icon, accessibleLabel }: BadgeXXSProps) {
  const style = tone === 'colored'
    ? { '--badge-palette-color': `var(--blank-color-${color}-${color === 'yellow' ? 700 : 600})` } as CSSProperties
    : undefined

  return (
    <span className="blank-badge" data-size="xxs" data-tone={tone} data-layout="icon" role="img" aria-label={accessibleLabel} style={style}>
      <span className="blank-badge__icon" aria-hidden="true">{icon}</span>
    </span>
  )
}
