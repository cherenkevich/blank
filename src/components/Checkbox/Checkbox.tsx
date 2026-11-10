import { useLayoutEffect, useRef } from 'react'
import type { SelectionInputProps } from '../selection/types'
import '../selection/selection.css'
import './Checkbox.css'

export type CheckboxProps = SelectionInputProps & { indeterminate?: boolean }

export function Checkbox({ label, indeterminate = false, onChange, ...inputProps }: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <label className="blank-selection blank-checkbox">
      <span className="blank-selection__control">
        <input
          {...inputProps}
          ref={inputRef}
          className="blank-selection__input"
          type="checkbox"
          onChange={event => {
            event.currentTarget.indeterminate = indeterminate
            onChange?.(event)
          }}
        />
        <span className="blank-selection__indicator" aria-hidden="true" />
      </span>
      {label && <span>{label}</span>}
    </label>
  )
}
