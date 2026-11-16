import type { CSSProperties } from 'react'
import './Image.css'

const imageSizes = { s: 24, m: 40, l: 56, xl: 72 } as const

export type ImageProps = {
  src: string
  alt: string
  fit?: 'cover' | 'scale-down'
  style?: CSSProperties
} & (
  | { size?: 's'; ratio?: never }
  | { size: Exclude<keyof typeof imageSizes, 's'> | 'full-width'; ratio?: number }
)

export function Image({ src, alt, size = 's', ratio, fit = 'cover', style }: ImageProps) {
  const pixels = size === 'full-width' ? undefined : imageSizes[size]
  const framed = size === 'full-width' || ratio !== undefined
  const aspectRatio = ratio && Number.isFinite(ratio) && ratio > 0 ? ratio : 1
  const squareSize = framed ? undefined : pixels

  return (
    <span
      className="blank-image"
      data-size={size}
      data-framed={framed || undefined}
      style={framed ? { inlineSize: pixels, aspectRatio } : undefined}
    >
      <img
        key={src}
        className="blank-image__photo"
        data-fit={fit}
        src={src}
        alt={alt}
        width={squareSize}
        height={squareSize}
        style={style}
        onLoad={event => { event.currentTarget.dataset.loaded = '' }}
        onError={event => { event.currentTarget.dataset.failed = '' }}
      />
    </span>
  )
}
