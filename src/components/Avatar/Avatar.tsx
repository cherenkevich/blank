import { useState } from 'react'
import type { CSSProperties } from 'react'
import { getAvatarColor } from './avatarColors'
import type { PaletteColor } from '../paletteColors'
import { BadgeMarker } from '../Badge/BadgeMarker'
import { BadgeXXS } from '../Badge/BadgeXXS'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import './Avatar.css'

type AvatarStatus = { label: string } & (
  | { kind?: 'dot'; tone: 'positive' | 'neutral-primary' | 'attention' }
  | { kind: 'icon'; icon: IconName; color: PaletteColor }
)

export type AvatarProps = {
  name: string
  src?: string
  initials?: string
  /** @default 'xl' */
  size?: 's' | 'm' | 'l' | 'xl'
  /** @default 'default' */
  tone?: 'auto' | 'default' | 'always-inverted' | PaletteColor
  /** @default false */
  decorative?: boolean
  /** @default false */
  hasBorder?: boolean
  style?: CSSProperties
  status?: AvatarStatus
}

export function Avatar({ name, src, initials, size = 'xl', tone = 'default', decorative = false, hasBorder = false, style, status }: AvatarProps) {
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
      style={colorStyle ? { ...colorStyle, ...style } : style}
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
        fallback && <span className="blank-avatar__initials" aria-hidden="true">{fallback}</span>
      )}
    </span>
  )

  if (!status || (status.kind === 'icon' && size !== 'xl')) return avatar

  return (
    <span className="blank-avatar-with-status">
      {avatar}
      {status.kind === 'icon' ? (
        <span className="blank-avatar__status blank-avatar__status--icon">
          <BadgeXXS
            size="xxs"
            tone="colored"
            color={status.color}
            icon={<Icon name={status.icon} variant="fill" />}
            accessibleLabel={status.label}
          />
        </span>
      ) : (
        <span className="blank-avatar__status">
          <BadgeMarker kind="dot" size={size === 'xl' ? 'xs-large' : 'xs'} tone={status.tone} label={status.label} hasBorder />
        </span>
      )}
    </span>
  )
}
