import { useId } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { BadgeMarkerProps } from '../Badge/Badge'
import { Spinner } from '../Spinner/Spinner'
import '../shared/button-sizing.css'
import './Button.css'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'tertiary' | 'floating' | 'warning' | 'danger'
export type ButtonSize = 'xs' | 's' | 'm' | 'l'

type ButtonContent =
  | { label: string; leadingIcon?: ReactNode; trailingIcon?: ReactNode; icon?: never }
  | { label?: never; icon: ReactNode; 'aria-label': string; leadingIcon?: never; trailingIcon?: never }

type ButtonIndicator =
  | { kind: 'dot'; size?: 'xs' | 'xs-large'; label?: string }
  | { kind: 'count'; value: string | number; size?: never; label?: string }
  | { kind: 'compact-label'; value: string; size?: never; label?: string }

const indicatorSizes = {
  xs: 'xs',
  s: 'xs',
  m: 's',
  l: 'm',
} satisfies Record<ButtonSize, BadgeMarkerProps['size']>

export type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'children'> & ButtonContent & {
  /** @default 'primary' */
  variant?: ButtonVariant
  /** @default 'm' */
  size?: ButtonSize
  /** @default false */
  loading?: boolean
  /** @default false */
  fullWidth?: boolean
  /** @default 'corner' */
  indicatorPlacement?: 'corner' | 'inline'
  indicator?: ButtonIndicator
}

/**
 * @default disabled false
 * @default type 'button'
 */
export function Button({
  label, icon, leadingIcon, trailingIcon, size = 'm', variant = 'primary',
  loading = false, fullWidth = false, disabled = false, type = 'button', className, indicator, indicatorPlacement = 'corner', ...props
}: ButtonProps) {
  const iconOnly = label === undefined
  const indicatorId = useId()
  const dotSize = iconOnly || size === 'xs' ? 'xs' : 'xs-large'
  const indicatorSize = indicator?.size ?? (indicator?.kind === 'dot' ? dotSize : indicatorSizes[size])
  const indicatorLabel = indicator?.label ?? (indicator && indicator.kind !== 'dot' ? String(indicator.value) : undefined)
  const description = indicatorLabel
    ? [props['aria-describedby'], indicatorId].filter(Boolean).join(' ')
    : props['aria-describedby']

  const inlineIndicator = indicatorPlacement === 'inline' && !iconOnly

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
      aria-describedby={description}
      aria-busy={loading || undefined}
      disabled={disabled}
    >
      <span className="blank-button__surface">
        <span className="blank-button__content" aria-hidden="true">
          {iconOnly ? <span className="blank-button__icon">{icon}</span> : (
            <>
              {leadingIcon && <span className="blank-button__icon blank-button__icon--leading">{leadingIcon}</span>}
              <span className="blank-button__label">{label}</span>
              {indicator && inlineIndicator && <Badge {...indicator} size={indicatorSize} />}
              {trailingIcon && <span className="blank-button__icon blank-button__icon--trailing">{trailingIcon}</span>}
            </>
          )}
        </span>
        {loading && (
          <span className="blank-button__loading">
            <Spinner
              size={size === 'xs' ? 'xs' : size === 's' ? 's' : 'm'}
              tone={variant === 'secondary' || variant === 'outline' || variant === 'tertiary' ? 'neutral' : 'inherit'}
              decorative
            />
          </span>
        )}
        {indicator && !inlineIndicator && (
          <span className="blank-button__indicator" aria-hidden="true">
            <Badge {...indicator} size={indicatorSize} tone="attention" hasBorder />
          </span>
        )}
      </span>
      {indicatorLabel && <span id={indicatorId} hidden>{indicatorLabel}</span>}
    </button>
  )
}
