import { useState } from 'react'
import type { CSSProperties } from 'react'
import { getAvatarColor } from './avatarColors'
import type { avatarColors } from './avatarColors'
import './Avatar.css'

export type AvatarProps = {
  name: string
  src?: string
  initials?: string
  size?: 's' | 'm' | 'l' | 'xl'
  tone?: 'auto' | 'default' | 'always-inverted' | typeof avatarColors[number]
  decorative?: boolean
  hasBorder?: boolean
}

export function Avatar({ name, src, initials, size = 'xl', tone = 'default', decorative = false, hasBorder = false }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const showPhoto = src && src !== failedSrc
  const words = name.trim().split(/\s+/u)
  const fallback = initials ?? [words[0], words.length > 1 ? words.at(-1) : undefined]
    .map(word => word ? Array.from(word)[0] : '').join('')
  const initialsTone = showPhoto ? undefined : tone === 'auto' ? getAvatarColor(fallback) : tone
  const colorStyle = initialsTone && initialsTone !== 'default' && initialsTone !== 'always-inverted'
    ? { '--avatar-initials-background': `var(--blank-color-${initialsTone}-500)` } as CSSProperties
    : undefined

  return (
    <span
      className="blank-avatar"
      data-size={size}
      data-initials-tone={initialsTone}
      style={colorStyle}
      data-bordered={hasBorder || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
    >
      {showPhoto ? (
        <img className="blank-avatar__photo" src={src} alt="" onError={() => setFailedSrc(src)} />
      ) : (
        <span className="blank-avatar__initials" aria-hidden="true">{fallback}</span>
      )}
    </span>
  )
}
