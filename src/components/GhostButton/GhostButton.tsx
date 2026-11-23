import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { NavigationChevron } from '../Icon/NavigationChevron'
import '../shared/button-sizing.css'
import './GhostButton.css'
import '../shared/touch-target.css'

export type GhostButtonSize = 'xs' | 's' | 'm'

export type GhostButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'children'> & {
  label: string
  size?: GhostButtonSize
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  hasChevron?: boolean
}

export function GhostButton({
  label, size = 'm', leadingIcon, trailingIcon, hasChevron = true, type = 'button', className, ...props
}: GhostButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={className ? `blank-ghost-button ${className}` : 'blank-ghost-button'}
      data-size={size}
    >
      <span className="blank-ghost-button__content">
        {leadingIcon && <span className="blank-ghost-button__leading" aria-hidden="true">{leadingIcon}</span>}
        <span className="blank-ghost-button__label">{label}</span>
        {trailingIcon && <span className="blank-ghost-button__trailing" aria-hidden="true">{trailingIcon}</span>}
        {hasChevron && <NavigationChevron />}
      </span>
    </button>
  )
}
