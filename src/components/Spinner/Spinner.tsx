import { spinnerSizeToken } from './sizes'
import type { SpinnerSize } from './sizes'
import './Spinner.css'

export type SpinnerProps = {
  size?: SpinnerSize
  tone?: 'default' | 'neutral' | 'inherit'
  label?: string
  decorative?: boolean
}

export function Spinner({ size = 'm', tone = 'default', label = 'Loading', decorative = false }: SpinnerProps) {
  return (
    <span
      className="blank-spinner"
      style={{ inlineSize: spinnerSizeToken(size), blockSize: spinnerSizeToken(size) }}
      data-tone={tone}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative || undefined}
    >
      <svg className="blank-spinner__graphic" viewBox="0 0 32 32" aria-hidden="true">
        <circle
          className="blank-spinner__arc"
          cx="16"
          cy="16"
          r="12"
          pathLength="4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="3 1"
        />
      </svg>
      {!decorative && <span className="blank-spinner__label">{label}</span>}
    </span>
  )
}
