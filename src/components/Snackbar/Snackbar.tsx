import type { ReactNode } from 'react'
import './Snackbar.css'

export type SnackbarProps = {
  className?: string
  title: ReactNode
  description?: ReactNode
  layout?: 'vertical' | 'horizontal' | 'hug'
  fit?: 'relaxed' | 'normal' | 'tight'
  leading?: ReactNode
  trailing?: ReactNode
  cornerAction?: ReactNode
  actions?: ReactNode
}

export function Snackbar({
  className, title, description, layout = 'vertical', fit = 'relaxed', leading, trailing, cornerAction, actions,
}: SnackbarProps) {
  return (
    <div className={className ? `blank-snackbar ${className}` : "blank-snackbar"} data-layout={layout} data-fit={fit}>
      <div className="blank-snackbar__body">
        {leading && <div className="blank-snackbar__accessory">{leading}</div>}
        <div className="blank-snackbar__text">
          <div className="blank-snackbar__title">{title}</div>
          {description && <div className="blank-snackbar__description">{description}</div>}
        </div>
        {trailing && <div className="blank-snackbar__accessory">{trailing}</div>}
      </div>
      {cornerAction && <div className="blank-snackbar__corner-action">{cornerAction}</div>}
      {actions && <div className="blank-snackbar__actions">{actions}</div>}
    </div>
  )
}
