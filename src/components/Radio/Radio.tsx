import type { ComponentPropsWithoutRef } from 'react'
import './Radio.css'

export type RadioProps = { name: string; value: string; invalid?: boolean } & Pick<ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'disabled' | 'required' | 'onChange' | 'aria-describedby' | 'aria-invalid'
> & (
  | { label: string; 'aria-label'?: never }
  | { label?: never; 'aria-label': string }
)

/**
 * @default aria-invalid invalid || undefined
 * @nativeForwarded aria-label
 */
export function Radio({ label, invalid, 'aria-invalid': ariaInvalid = invalid || undefined, ...inputProps }: RadioProps) {
  return (
    <label className="blank-radio">
      <span className="blank-radio__control">
        <input {...inputProps} className="blank-radio__input" type="radio" aria-invalid={ariaInvalid} />
        <span className="blank-radio__indicator" aria-hidden="true" />
      </span>
      {label && <span>{label}</span>}
    </label>
  )
}
