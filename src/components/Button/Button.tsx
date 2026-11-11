import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Spinner } from '../Spinner/Spinner'
import './Button.css'

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'floating' | 'warning' | 'danger'
export type ButtonSize = 'xs' | 's' | 'm' | 'l'

type ButtonContent =
  | { label: string; size?: ButtonSize; leadingIcon?: ReactNode; trailingIcon?: ReactNode; icon?: never }
  | { label?: never; size?: Exclude<ButtonSize, 'xs'>; icon: ReactNode; 'aria-label': string; leadingIcon?: never; trailingIcon?: never }

export type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'children'> & ButtonContent & {
  variant?: ButtonVariant
  loading?: boolean
  fullWidth?: boolean
}

export function Button({
  label, icon, leadingIcon, trailingIcon, size = 'm', variant = 'primary',
  loading = false, fullWidth = false, disabled = false, type = 'button', className, ...props
}: ButtonProps) {
  const iconOnly = label === undefined

  return (
    <button
      {...props}
      type={type}
      className={className ? `blank-button ${className}` : 'blank-button'}
      data-size={size}
      data-variant={variant}
      data-icon-only={iconOnly || undefined}
      data-full-width={fullWidth || undefined}
      data-loading={loading || undefined}
      aria-label={props['aria-label'] ?? label}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
    >
      <span className="blank-button__content" aria-hidden="true">
        {iconOnly ? <span className="blank-button__icon">{icon}</span> : (
          <>
            {leadingIcon && <span className="blank-button__icon blank-button__icon--leading">{leadingIcon}</span>}
            <span className="blank-button__label">{label}</span>
            {trailingIcon && <span className="blank-button__icon blank-button__icon--trailing">{trailingIcon}</span>}
          </>
        )}
      </span>
      {loading && (
        <span className="blank-button__loading">
          <Spinner size={size === 'xs' ? 'xs' : size === 's' ? 's' : 'm'} tone="inherit" decorative />
        </span>
      )}
    </button>
  )
}
