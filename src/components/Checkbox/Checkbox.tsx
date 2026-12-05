import { useLayoutEffect, useRef } from 'react'
import type { ComponentPropsWithoutRef } from 'react'
import { Icon } from '../Icon/Icon'
import './Checkbox.css'

export type CheckboxProps = { indeterminate?: boolean; invalid?: boolean } & Pick<ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'disabled' | 'required' | 'onChange' | 'aria-describedby' | 'aria-invalid'
> & (
  | { label: string; 'aria-label'?: never }
  | { label?: never; 'aria-label': string }
)

/**
 * @default indeterminate false
 * @default aria-invalid invalid || undefined
 * @nativeForwarded aria-label
 */
export function Checkbox({ label, indeterminate = false, invalid, 'aria-invalid': ariaInvalid = invalid || undefined, onChange, ...inputProps }: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <label className="blank-checkbox">
      <span className="blank-checkbox__control">
        <input
          {...inputProps}
          ref={inputRef}
          className="blank-checkbox__input"
          type="checkbox"
          aria-invalid={ariaInvalid}
          onChange={event => {
            event.currentTarget.indeterminate = indeterminate
            onChange?.(event)
          }}
        />
        <span className="blank-checkbox__indicator" aria-hidden="true">
          <span className="blank-checkbox__mark blank-checkbox__mark--checked">
            <Icon name="checkmark-2-small" variant="stroke" />
          </span>
          <span className="blank-checkbox__mark blank-checkbox__mark--mixed">
            <Icon name="minus-small" variant="stroke" />
          </span>
        </span>
      </span>
      {label && <span>{label}</span>}
    </label>
  )
}
