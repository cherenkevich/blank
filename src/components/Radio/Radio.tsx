import type { SelectionInputProps } from '../selection/types'
import '../selection/selection.css'
import './Radio.css'

export type RadioProps = SelectionInputProps & { name: string; value: string }

export function Radio({ label, ...inputProps }: RadioProps) {
  return (
    <label className="blank-selection blank-radio">
      <span className="blank-selection__control">
        <input {...inputProps} className="blank-selection__input" type="radio" />
        <span className="blank-selection__indicator" aria-hidden="true" />
      </span>
      {label && <span>{label}</span>}
    </label>
  )
}
