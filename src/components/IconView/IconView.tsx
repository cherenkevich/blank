import type { CSSProperties } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import type { PaletteColor } from '../../tokens/paletteColors'
import './IconView.css'

export type IconViewProps = {
  name: IconName
  size?: 40 | 56 | 64 | 96
  color?: 'black' | 'neutral' | PaletteColor
  label?: string
}

export function IconView({ name, size = 40, color, label }: IconViewProps) {
  const style = color && color !== 'black'
    ? { '--icon-view-background': `var(--blank-color-${color}-500)` } as CSSProperties
    : undefined

  return (
    <span
      className="blank-icon-view"
      data-size={size}
      data-color={color}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Icon name={name} variant="fill" />
    </span>
  )
}
