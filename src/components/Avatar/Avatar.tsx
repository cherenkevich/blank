import { useState } from 'react'
import type { CSSProperties } from 'react'
import xl from './xl-initials.svg'
import l from './l-initials.svg'
import m from './m-initials.svg'
import s from './s-initials.svg'
import type { avatarColors } from './avatarColors'
import './Avatar.css'

const backgrounds = { xl, l, m, s }

export type AvatarProps = {
  name: string
  src?: string
  initials?: string
  size?: keyof typeof backgrounds
  tone?: 'default' | 'always-inverted' | typeof avatarColors[number]
  decorative?: boolean
  hasBorder?: boolean
}

export function Avatar({ name, src, initials, size = 'xl', tone = 'default', decorative = false, hasBorder = false }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const showPhoto = src && src !== failedSrc
  const initialsTone = showPhoto ? undefined : tone
  const colorStyle = initialsTone && initialsTone !== 'default' && initialsTone !== 'always-inverted'
    ? { '--avatar-initials-background': `var(--blank-color-${initialsTone}-500)` } as CSSProperties
    : undefined
  const words = name.trim().split(/\s+/u)
  const fallback = initials ?? [words[0], words.length > 1 ? words.at(-1) : undefined]
    .map(word => word ? Array.from(word)[0] : '').join('')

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
        <>
          {tone === 'default' && <img className="blank-avatar__backdrop" src={backgrounds[size]} alt="" />}
          <span className="blank-avatar__initials" aria-hidden="true">{fallback}</span>
        </>
      )}
    </span>
  )
}
