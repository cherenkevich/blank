import type { CSSProperties, ReactNode } from 'react'
import { Avatar } from '../Avatar/Avatar'
import type { AvatarProps } from '../Avatar/Avatar'
import { Icon } from '../Icon/Icon'
import { BadgeMarker } from './BadgeMarker'
import type { BadgeMarkerProps, EmbeddedBadgeMarkerProps } from './BadgeMarker'
import { BadgeXXS } from './BadgeXXS'
import type { BadgeTone, BadgeXXSProps } from './BadgeXXS'
import './Badge.css'

export type { BadgeMarkerProps, EmbeddedBadgeMarkerProps } from './BadgeMarker'

type BadgeAppearance = BadgeTone & {
  /** @default 'm' */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl'
}

type BadgeAction =
  | { onClick?: () => void; dismiss?: never }
  | { onClick?: never; dismiss: { label: string; icon?: ReactNode; onDismiss: () => void } }

export type BadgeLabelProps = BadgeAppearance & BadgeAction & { kind?: 'label' } & ({
  label: string
  icon?: never
  avatar?: Omit<AvatarProps, 'size'>
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  marker?: EmbeddedBadgeMarkerProps & { kind: 'count' | 'dot' }
} | {
  label?: never
  accessibleLabel: string
} & (
  | { icon: ReactNode; avatar?: never }
  | { icon?: never; avatar: Omit<AvatarProps, 'size'> }
))

/**
 * @apiForm label label
 * @apiForm icon-only icon !size=xxs
 * @apiForm avatar-only avatar !label
 * @apiForm marker kind=count
 * @apiForm marker kind=compact-label
 * @apiForm marker kind=dot
 * @apiForm xxs size=xxs
 */
export type BadgeProps = BadgeLabelProps | BadgeMarkerProps | BadgeXXSProps

export function Badge(props: BadgeProps) {
  if (props.size === 'xxs') return <BadgeXXS {...props} />

  switch (props.kind) {
    case 'count':
    case 'compact-label':
    case 'dot':
      return <BadgeMarker {...props} />
    default:
      return <LabelBadge {...props} />
  }
}

const markerSizes = { xs: 'xs', s: 's', m: 's', l: 'm', xl: 'm' } as const

function LabelBadge(props: BadgeLabelProps) {
  const size = props.size ?? 'm'
  const avatarSize = size === 'xl' ? 'l' : size === 'l' ? 'm' : 's'
  const iconOnly = 'accessibleLabel' in props
  const accessibleLabel = iconOnly ? props.accessibleLabel : undefined
  const appearance = {
    className: 'blank-badge',
    'data-size': size,
    'data-tone': props.tone ?? 'default',
    style: props.tone === 'colored'
      ? { '--badge-palette-color': `var(--blank-color-${props.color}-500)` } as CSSProperties
      : undefined,
    'data-layout': iconOnly ? 'icon' : undefined,
    'data-dismissible': props.dismiss ? true : undefined,
  }

  const avatar = props.avatar && (
    <span className="blank-badge__avatar">
      <Avatar {...props.avatar} size={avatarSize} />
    </span>
  )

  const content = iconOnly ? (
    avatar ?? <span className="blank-badge__icon" aria-hidden="true">{props.icon}</span>
  ) : (
    <>
      {avatar}
      {props.leadingIcon && <span className="blank-badge__icon blank-badge__icon--leading" aria-hidden="true">{props.leadingIcon}</span>}
      <span className="blank-badge__label">{props.label}</span>
      {props.marker && (
        <span className="blank-badge__marker">
          <BadgeMarker {...props.marker} size={props.marker.size ?? markerSizes[size]} />
        </span>
      )}
      {props.trailingIcon && <span className="blank-badge__icon blank-badge__icon--trailing" aria-hidden="true">{props.trailingIcon}</span>}
    </>
  )

  return props.onClick ? (
    <button {...appearance} type="button" aria-label={accessibleLabel} onClick={props.onClick}>
      {content}
    </button>
  ) : (
    <span {...appearance} role={iconOnly && !props.dismiss ? 'img' : undefined} aria-label={props.dismiss ? undefined : accessibleLabel}>
      {iconOnly && props.dismiss ? <span className="blank-badge__compact-content" role="img" aria-label={accessibleLabel}>{content}</span> : content}
      {props.dismiss && (
        <button className="blank-badge__dismiss" type="button" aria-label={props.dismiss.label} onClick={props.dismiss.onDismiss}>
          <span className="blank-badge__icon" aria-hidden="true">
            {props.dismiss.icon ?? <Icon name="circle-x" variant="fill" />}
          </span>
        </button>
      )}
    </span>
  )
}
