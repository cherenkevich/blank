import type { ComponentPropsWithRef } from 'react'
import { Icon } from '../Icon/Icon'
import './Select.css'

export type SelectProps = Omit<ComponentPropsWithRef<'select'>, 'multiple' | 'size'>

export function Select(props: SelectProps) {
  return (
    <span className="blank-select">
      <select {...props} />
      <span className="blank-select__chevron" aria-hidden="true">
        <Icon name="chevron-grabber-vertical" variant="stroke" />
      </span>
    </span>
  )
}
