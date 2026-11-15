import type { ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { BadgeLabelProps } from '../Badge/Badge'
import { Icon } from '../Icon/Icon'
import './Snackbar.css'

export type SnackbarProps = {
  className?: string
  title: ReactNode
  titleBadge?: BadgeLabelProps & { size?: never; onClick?: never; dismiss?: never }
  description?: ReactNode
  layout?: 'vertical' | 'horizontal' | 'hug'
  fit?: 'relaxed' | 'normal' | 'tight'
  leading?: ReactNode
  trailing?: ReactNode
  onDismiss?: () => void
  dismissLabel?: string
  actions?: ReactNode
}

export function Snackbar({
  className, title, titleBadge, description, layout = 'vertical', fit = 'relaxed', leading, trailing, onDismiss, dismissLabel = 'Dismiss', actions,
}: SnackbarProps) {
  return (
    <div className={className ? `blank-snackbar ${className}` : "blank-snackbar"} data-layout={layout} data-fit={fit}>
      <div className="blank-snackbar__body">
        {leading && <div className="blank-snackbar__accessory">{leading}</div>}
        <div className="blank-snackbar__text">
          <div className="blank-snackbar__title">
            {titleBadge ? (
              <>
                <div className="blank-snackbar__title-text">{title}</div>
                <div className="blank-snackbar__title-badge"><Badge {...titleBadge} size="xs" /></div>
              </>
            ) : title}
          </div>
          {description && <div className="blank-snackbar__description">{description}</div>}
        </div>
        {trailing && <div className="blank-snackbar__accessory">{trailing}</div>}
      </div>
      {!actions && onDismiss && (
        <div className="blank-snackbar__corner-action">
          <Icon name="circle-x" variant="fill" className="blank-snackbar__dismiss blank-touch-target" aria-label={dismissLabel} onClick={onDismiss} />
        </div>
      )}
      {actions && <div className="blank-snackbar__actions">{actions}</div>}
    </div>
  )
}
