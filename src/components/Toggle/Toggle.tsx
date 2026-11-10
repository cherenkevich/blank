import type { ComponentPropsWithoutRef } from 'react'
import './Toggle.css'

type ToggleInputProps = Pick<ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'disabled' | 'onChange' | 'aria-describedby'
>

export type ToggleProps = ToggleInputProps & {
  size?: 's' | 'm'
} & (
  | { label: string; 'aria-label'?: never }
  | { label?: never; 'aria-label': string }
)

export function Toggle({ label, size = 'm', ...inputProps }: ToggleProps) {
  return (
    <label className="blank-toggle" data-size={size}>
      <span className="blank-toggle__control">
        <input {...inputProps} className="blank-toggle__input" type="checkbox" role="switch" />
        <span className="blank-toggle__track" aria-hidden="true">
          <span className="blank-toggle__thumb" />
        </span>
      </span>
      {label && <span className="blank-toggle__label">{label}</span>}
    </label>
  )
}
