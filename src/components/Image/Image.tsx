import type { CSSProperties } from 'react'
import './Image.css'

const imageSizes = { m: 24, l: 40, poster: 72 } as const

export type ImageProps = {
  src: string
  alt: string
  size?: keyof typeof imageSizes
  fit?: 'cover' | 'scale-down'
  style?: CSSProperties
}

export function Image({ src, alt, size = 'm', fit = 'cover', style }: ImageProps) {
  const pixels = imageSizes[size]

  return (
    <span className="blank-image" data-size={size}>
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
