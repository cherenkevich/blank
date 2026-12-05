import './Separator.css'

export type SeparatorVariant = 'no-bleed' | 'full-width' | 'left-20' | 'left-36'

export type SeparatorProps = {
  /** @default 'full-width' */
  variant?: SeparatorVariant
  position?: 'top' | 'bottom'
  className?: string
}

export function Separator({ variant = 'full-width', position, className }: SeparatorProps) {
  return (
    <div
      aria-hidden="true"
      className={className ? `blank-separator ${className}` : 'blank-separator'}
      data-variant={variant}
      data-position={position}
    />
  )
}
