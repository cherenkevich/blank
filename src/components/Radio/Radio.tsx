import type { ComponentPropsWithoutRef } from 'react'
import './Radio.css'

export type RadioProps = { name: string; value: string } & Pick<ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'disabled' | 'required' | 'onChange' | 'aria-describedby'
> & (
  | { label: string; 'aria-label'?: never }
  | { label?: never; 'aria-label': string }
)

export function Radio({ label, ...inputProps }: RadioProps) {
  return (
    <label className="blank-radio">
      <span className="blank-radio__control">
        <input {...inputProps} className="blank-radio__input" type="radio" />
        <span className="blank-radio__indicator" aria-hidden="true" />
      </span>
      {label && <span>{label}</span>}
    </label>
  )
}
