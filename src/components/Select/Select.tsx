import type { ComponentPropsWithRef } from 'react'
import { Icon } from '../Icon/Icon'
import '../Button/button-sizing.css'
import './Select.css'

export type SelectSize = 'xs' | 's' | 'm'

export type SelectProps = Omit<ComponentPropsWithRef<'select'>, 'multiple' | 'size'> & {
  size?: SelectSize
}

export function Select({ size = 'm', ...props }: SelectProps) {
  return (
    <span className="blank-select" data-size={size}>
      <select {...props} />
      <span className="blank-select__chevron" aria-hidden="true">
        <Icon name="chevron-grabber-vertical" variant="stroke" />
      </span>
    </span>
  )
}
