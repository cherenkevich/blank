import { useState } from 'react'
import type { CSSProperties } from 'react'
import { getAvatarColor } from './avatarColors'
import type { PaletteColor } from '../../tokens/paletteColors'
import { BadgeMarker } from '../Badge/BadgeMarker'
import './Avatar.css'

export type AvatarProps = {
  name: string
  src?: string
  initials?: string
  size?: 's' | 'm' | 'l' | 'xl'
  tone?: 'auto' | 'default' | 'always-inverted' | PaletteColor
  decorative?: boolean
  hasBorder?: boolean
  status?: { tone: 'positive' | 'neutral-primary' | 'attention'; label: string }
}

export function Avatar({ name, src, initials, size = 'xl', tone = 'default', decorative = false, hasBorder = false, status }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const showPhoto = src && src !== failedSrc
  const words = name.trim().split(/\s+/u)
  const fallback = initials ?? [words[0], words.length > 1 ? words.at(-1) : undefined]
    .map(word => word ? Array.from(word)[0] : '').join('')
  const initialsTone = showPhoto ? undefined : tone === 'auto' ? getAvatarColor(fallback) : tone
  const colorStyle = initialsTone && initialsTone !== 'default' && initialsTone !== 'always-inverted'
    ? { '--avatar-initials-background': `var(--blank-color-${initialsTone}-500)` } as CSSProperties
    : undefined

  const avatar = (
    <span
      className="blank-avatar"
      data-size={size}
      data-initials-tone={initialsTone}
      data-photo={Boolean(showPhoto) || undefined}
      style={colorStyle}
      data-bordered={hasBorder || undefined}
      role={decorative || showPhoto ? undefined : 'img'}
      aria-label={decorative || showPhoto ? undefined : name}
      aria-hidden={decorative || undefined}
    >
      {showPhoto ? (
        <img
          key={src}
          className="blank-avatar__photo"
          src={src}
          alt={decorative ? '' : name}
          onLoad={event => { event.currentTarget.dataset.loaded = '' }}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="blank-avatar__initials" aria-hidden="true">{fallback}</span>
      )}
    </span>
  )

  if (!status) return avatar

  return (
    <span className="blank-avatar-with-status">
      {avatar}
      <span className="blank-avatar__status">
        <BadgeMarker kind="dot" size="xs" tone={status.tone} label={status.label} hasBorder />
      </span>
    </span>
  )
}
