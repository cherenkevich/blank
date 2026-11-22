import type { ReactElement } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import { Snackbar } from '../Snackbar/Snackbar'
import type { SnackbarProps } from '../Snackbar/Snackbar'
import './Notification.css'

export type NotificationTone = 'neutral' | 'warning' | 'critical' | 'positive'

export type NotificationProps = Pick<SnackbarProps, 'className' | 'title'> & {
  tone?: NotificationTone
  description: string
  actions: ReactElement | readonly [ReactElement, ...ReactElement[]]
}

const toneIcons = {
  neutral: 'circle-info',
  warning: 'exclamation-triangle',
  critical: 'exclamation-triangle',
  positive: 'circle-check',
} satisfies Record<NotificationTone, IconName>

export function Notification({ tone = 'neutral', className, ...props }: NotificationProps) {
  const classes = ['blank-notification', `blank-notification--${tone}`, className].filter(Boolean).join(' ')

  return (
    <Snackbar
      {...props}
      className={classes}
      leading={
        <span className="blank-notification__icon">
          <Icon name={toneIcons[tone]} variant="stroke" />
        </span>
      }
    />
  )
}
