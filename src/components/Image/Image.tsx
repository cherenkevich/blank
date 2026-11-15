import type { CSSProperties } from 'react'
import './Image.css'

const imageSizes = { m: 24, l: 40, poster: 72 } as const

export type ImageProps = {
  src: string
  alt: string
  fit?: 'cover' | 'scale-down'
  style?: CSSProperties
} & (
  | { size?: keyof typeof imageSizes; ratio?: never }
  | { size: 'full-width'; ratio?: number }
)

export function Image({ src, alt, size = 'm', ratio = 1, fit = 'cover', style }: ImageProps) {
  const fullWidth = size === 'full-width'
  const pixels = fullWidth ? undefined : imageSizes[size]
  const aspectRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 1

  return (
    <span className="blank-image" data-size={size} style={fullWidth ? { aspectRatio } : undefined}>
      <img
        key={src}
        className="blank-image__photo"
        data-fit={fit}
        src={src}
        alt={alt}
        width={pixels}
        height={pixels}
        style={style}
        onLoad={event => { event.currentTarget.dataset.loaded = '' }}
        onError={event => { event.currentTarget.dataset.failed = '' }}
      />
    </span>
  )
}
