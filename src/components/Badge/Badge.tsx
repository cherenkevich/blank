import type { ReactNode } from 'react'
import { Avatar } from '../Avatar/Avatar'
import type { AvatarProps } from '../Avatar/Avatar'
import { Icon } from '../Icon/Icon'
import { Indicator } from '../Indicator/Indicator'
import type { IndicatorProps } from '../Indicator/Indicator'
import './Badge.css'

type BadgeAppearance = {
  size?: 'xs' | 's' | 'm' | 'l'
  tone?: 'default' | 'light' | 'inverted' | 'always-inverted'
}

export type BadgeProps = BadgeAppearance & ({
  label: string
  icon?: never
  avatar?: Omit<AvatarProps, 'size'>
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  indicator?: IndicatorProps & { size?: never }
} & (
  | { onClick: () => void; dismiss?: never }
  | { onClick?: never; dismiss?: { label: string; icon?: ReactNode; onDismiss: () => void } }
) | {
  label?: never
  accessibleLabel: string
  onClick?: () => void
} & (
  | { icon: ReactNode; avatar?: never }
  | { icon?: never; avatar: Omit<AvatarProps, 'size'> }
))

export function Badge(props: BadgeProps) {
  const size = props.size ?? 'm'
  const appearance = {
    className: 'blank-badge',
    'data-size': size,
    'data-tone': props.tone ?? 'default',
  }

  const avatar = props.avatar && (
    <span className="blank-badge__avatar">
      <Avatar {...props.avatar} size={size === 'l' ? 'm' : 's'} />
    </span>
  )

  if ('accessibleLabel' in props) {
    const content = avatar ?? <span className="blank-badge__icon" aria-hidden="true">{props.icon}</span>
    return props.onClick ? (
      <button {...appearance} data-layout="icon" type="button" aria-label={props.accessibleLabel} onClick={props.onClick}>{content}</button>
    ) : (
      <span {...appearance} data-layout="icon" role="img" aria-label={props.accessibleLabel}>{content}</span>
    )
  }

  const content = (
    <>
      {avatar}
      {props.leadingIcon && <span className="blank-badge__icon blank-badge__icon--leading" aria-hidden="true">{props.leadingIcon}</span>}
      <span className="blank-badge__label">{props.label}</span>
      {props.indicator && <span className="blank-badge__indicator"><Indicator {...props.indicator} size={size === 'l' ? 'm' : size === 'xs' ? 'xs' : 's'} /></span>}
      {props.trailingIcon && <span className="blank-badge__icon blank-badge__icon--trailing" aria-hidden="true">{props.trailingIcon}</span>}
      {props.dismiss && (
        <button className="blank-badge__dismiss" type="button" aria-label={props.dismiss.label} onClick={props.dismiss.onDismiss}>
          <span className="blank-badge__icon" aria-hidden="true">
            {props.dismiss.icon ?? <Icon name="cross-medium" variant="stroke" />}
          </span>
        </button>
      )}
    </>
  )

  return props.onClick ? (
    <button {...appearance} type="button" onClick={props.onClick}>{content}</button>
  ) : (
    <span {...appearance}>{content}</span>
  )
}
