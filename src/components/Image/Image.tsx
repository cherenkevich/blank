import type { CSSProperties } from 'react'
import './Image.css'

const imageSizes = { s: 24, m: 40, l: 56, xl: 72 } as const

export type ImageProps = {
  src: string
  alt: string
  /** @default 'cover' */
  fit?: 'cover' | 'scale-down'
  style?: CSSProperties
} & (
  | { size?: 's'; ratio?: never }
  | { size: Exclude<keyof typeof imageSizes, 's'> | 'full-width' | number; ratio?: number }
)

/**
 * @default size 's'
 */
export function Image({ src, alt, size = 's', ratio, fit = 'cover', style }: ImageProps) {
  const resolvedSize = typeof size === 'number' && (!Number.isSafeInteger(size) || size <= 0) ? 's' : size
  const pixels = typeof resolvedSize === 'number'
    ? resolvedSize
    : resolvedSize === 'full-width' ? undefined : imageSizes[resolvedSize]
  const framed = ratio !== undefined
  const aspectRatio = ratio && Number.isFinite(ratio) && ratio > 0 ? ratio : 1
  const squareSize = framed ? undefined : pixels
  const customFrameWidth = typeof resolvedSize === 'number' || resolvedSize === 'xl' ? pixels : undefined

  return (
    <span
      className="blank-image"
      data-size={resolvedSize}
      data-framed={framed || undefined}
      style={{
        '--image-width': customFrameWidth ? `${customFrameWidth}px` : undefined,
        ...(framed && { inlineSize: customFrameWidth, aspectRatio }),
      } as CSSProperties}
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
