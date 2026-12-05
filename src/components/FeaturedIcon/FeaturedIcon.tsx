import type { CSSProperties } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import type { PaletteColor } from '../paletteColors'
import './FeaturedIcon.css'

export type FeaturedIconProps = {
  name: IconName
  /** @default 40 */
  size?: 40 | 56 | 72 | 80
  color?: 'black' | 'neutral' | PaletteColor
  label?: string
}

export function FeaturedIcon({ name, size = 40, color, label }: FeaturedIconProps) {
  const style = color && color !== 'black'
    ? { '--featured-icon-background': `var(--blank-color-${color}-500)` } as CSSProperties
    : undefined

  return (
    <span
      className="blank-featured-icon"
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
