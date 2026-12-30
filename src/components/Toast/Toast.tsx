import { Toaster } from 'sonner'
import type { ComponentProps } from 'react'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import { Snackbar } from '../Snackbar/Snackbar'
import './Toast.css'

const statusIcons = {
  info: 'circle-info',
  success: 'check-circle-2',
  warning: 'exclamation-triangle',
  error: 'exclamation-circle',
} satisfies Record<string, IconName>

export type ToastOptions = {
  title: string
  description?: string
  /** @default 'neutral' */
  tone?: 'neutral' | keyof typeof statusIcons
  action?: { label: string; onClick: () => void }
  duration?: number
  /** @default 'vertical' */
  layout?: 'vertical' | 'hug'
}

export function Toast({ title, description, tone = 'neutral', action, layout = 'vertical', onDismiss }: Omit<ToastOptions, 'duration'> & { onDismiss?: () => void }) {
  return (
    <Snackbar
      className="blank-toast"
      fit="relaxed"
      layout={layout}
      title={title}
      description={description}
      leading={tone !== 'neutral' && (
        <Icon name={statusIcons[tone]} variant="stroke" />
      )}
      onDismiss={onDismiss}
      dismissLabel="Dismiss notification"
      actions={action && (
        <GhostButton
          className="blank-touch-target"
          label={action.label}
          hasChevron={false}
          onClick={() => {
            action.onClick()
            onDismiss?.()
          }}
        />
      )}
    />
  )
}

export function ToastViewport({ position = 'bottom-right' }: Pick<ComponentProps<typeof Toaster>, 'position'>) {
  return (
    <div data-theme="dark" data-inherit-floating="">
      <Toaster
        className="blank-toast-viewport"
        position={position}
        offset={{
          top: 'var(--blank-spacing-24)',
          left: 'var(--blank-spacing-24)',
          right: 'var(--blank-spacing-24)',
          bottom: 'var(--blank-spacing-24)',
        }}
        mobileOffset={{
          top: 'calc(var(--blank-spacing-16) + env(safe-area-inset-top, 0px))',
          left: 'var(--blank-spacing-16)',
          right: 'var(--blank-spacing-16)',
          bottom: 'calc(var(--blank-spacing-16) + env(safe-area-inset-bottom, 0px))',
        }}
      />
    </div>
  )
}
