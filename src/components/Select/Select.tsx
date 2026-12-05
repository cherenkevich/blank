import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import '../shared/button-sizing.css'
import './Select.css'

export type SelectSize = 'xs' | 's' | 'm'

export type SelectProps = Omit<ComponentPropsWithRef<'select'>, 'multiple' | 'size'> & {
  /** @default 'm' */
  size?: SelectSize
  leadingIcon?: ReactNode
}

export function Select({ size = 'm', leadingIcon, ...props }: SelectProps) {
  return (
    <span className="blank-select" data-size={size}>
      <select {...props} />
      {leadingIcon != null && (
        <span className="blank-select__leading" aria-hidden="true">{leadingIcon}</span>
      )}
      <span className="blank-select__chevron" aria-hidden="true">
        <Icon name="chevron-grabber-vertical" variant="stroke" />
      </span>
    </span>
  )
}
