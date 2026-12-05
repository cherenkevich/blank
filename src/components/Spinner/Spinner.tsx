import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { spinnerSizeToken } from './sizes'
import type { SpinnerSize } from './sizes'
import './Spinner.css'

export type SpinnerVariant = 'ring' | 'petals'

const SpinnerVariantContext = createContext<SpinnerVariant>('petals')
const petalOpacities = [1, 0.2, 0.2, 0.2, 0.2, 0.3, 0.45, 0.6, 0.8]

export function SpinnerProvider({ variant, children }: { variant: SpinnerVariant; children: ReactNode }) {
  return <SpinnerVariantContext value={variant}>{children}</SpinnerVariantContext>
}

export type SpinnerProps = {
  /** @default 'm' */
  size?: SpinnerSize
  /** @default 'neutral' */
  tone?: 'default' | 'neutral' | 'inherit'
  /** @default 'Loading' */
  label?: string
  /** @default false */
  decorative?: boolean
}

export function Spinner({ size = 'm', tone = 'neutral', label = 'Loading', decorative = false }: SpinnerProps) {
  const variant = useContext(SpinnerVariantContext)

  return (
    <span
      className="blank-spinner"
      style={{ inlineSize: spinnerSizeToken(size), blockSize: spinnerSizeToken(size) }}
      data-tone={tone}
      data-variant={variant}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative || undefined}
    >
      <svg className="blank-spinner__graphic" viewBox="0 0 24 24" aria-hidden="true">
        {variant === 'petals' ? (
          <g className="blank-spinner__petals" stroke="currentColor" strokeLinecap="round">
            {petalOpacities.map((opacity, index) => (
              <line
                key={index}
                x1="12"
                x2="12"
                y1="3"
                y2="7"
                transform={`rotate(${index * 360 / petalOpacities.length} 12 12)`}
                opacity={opacity}
              />
            ))}
          </g>
        ) : (
          <circle
            className="blank-spinner__arc"
            cx="12"
            cy="12"
            r="9"
            pathLength="4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeDasharray="3 1"
          />
        )}
      </svg>
      {!decorative && <span className="blank-spinner__label">{label}</span>}
    </span>
  )
}
