import large from './l-default.svg'
import largeNeutral from './l-neutral.svg'
import medium from './m-default.svg'
import mediumNeutral from './m-neutral.svg'
import small from './s-default.svg'
import smallNeutral from './s-neutral.svg'
import extraSmall from './xs-default.svg'
import extraSmallNeutral from './xs-neutral.svg'
import './Spinner.css'

const artwork = {
  l: { default: large, neutral: largeNeutral },
  m: { default: medium, neutral: mediumNeutral },
  s: { default: small, neutral: smallNeutral },
  xs: { default: extraSmall, neutral: extraSmallNeutral },
}

export type SpinnerProps = {
  size?: keyof typeof artwork
  tone?: 'default' | 'neutral'
  label?: string
  decorative?: boolean
}

export function Spinner({ size = 'm', tone = 'default', label = 'Loading', decorative = false }: SpinnerProps) {
  return (
    <span
      className="blank-spinner"
      data-size={size}
      data-tone={tone}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative || undefined}
    >
      <span
        className="blank-spinner__arc"
        style={{ maskImage: `url("${artwork[size][tone]}")` }}
        aria-hidden="true"
      />
      {!decorative && <span className="blank-spinner__label">{label}</span>}
    </span>
  )
}
