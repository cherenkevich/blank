import type { CSSProperties, ReactNode } from 'react'
import type { PaletteColor } from '../../tokens/paletteColors'
import { Avatar } from '../Avatar/Avatar'
import type { AvatarProps } from '../Avatar/Avatar'
import { Icon } from '../Icon/Icon'
import { Indicator } from '../Indicator/Indicator'
import type { EmbeddedIndicatorProps } from '../Indicator/Indicator'
import './Badge.css'

type BadgeAppearance = {
  size?: 'xs' | 's' | 'm' | 'l'
} & (
  | { tone?: 'default' | 'light' | 'inverted' | 'always-inverted'; color?: never }
  | { tone: 'colored'; color: PaletteColor }
)

type BadgeAction =
  | { onClick?: () => void; dismiss?: never }
  | { onClick?: never; dismiss: { label: string; icon?: ReactNode; onDismiss: () => void } }

export type BadgeProps = BadgeAppearance & BadgeAction & ({
  label: string
  icon?: never
  avatar?: Omit<AvatarProps, 'size'>
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  indicator?: EmbeddedIndicatorProps
} | {
  label?: never
  accessibleLabel: string
} & (
  | { icon: ReactNode; avatar?: never }
  | { icon?: never; avatar: Omit<AvatarProps, 'size'> }
))

export function Badge(props: BadgeProps) {
  const size = props.size ?? 'm'
  const iconOnly = 'accessibleLabel' in props
  const action = props.dismiss?.onDismiss ?? props.onClick
  const accessibleLabel = props.dismiss?.label ?? (iconOnly ? props.accessibleLabel : undefined)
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
      <Avatar {...props.avatar} size={size === 'l' ? 'm' : 's'} />
    </span>
  )

  const content = iconOnly ? (
    avatar ?? <span className="blank-badge__icon" aria-hidden="true">{props.icon}</span>
  ) : (
    <>
      {avatar}
      {props.leadingIcon && <span className="blank-badge__icon blank-badge__icon--leading" aria-hidden="true">{props.leadingIcon}</span>}
      <span className="blank-badge__label">{props.label}</span>
      {props.indicator && <span className="blank-badge__indicator"><Indicator {...props.indicator} size={props.indicator.size ?? (size === 'l' ? 'm' : size === 'xs' ? 'xs' : 's')} /></span>}
      {props.trailingIcon && <span className="blank-badge__icon blank-badge__icon--trailing" aria-hidden="true">{props.trailingIcon}</span>}
    </>
  )

  return action ? (
    <button {...appearance} type="button" aria-label={accessibleLabel} onClick={action}>
      {content}
      {props.dismiss && (
        <span className="blank-badge__icon blank-badge__dismiss" aria-hidden="true">
          {props.dismiss.icon ?? <Icon name="circle-x" variant="fill" />}
        </span>
      )}
    </button>
  ) : (
    <span {...appearance} role={iconOnly ? 'img' : undefined} aria-label={accessibleLabel}>{content}</span>
  )
}
