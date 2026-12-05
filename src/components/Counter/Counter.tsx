import './Counter.css'

export type CounterProps = {
  value: number
  /** @default 'm' */
  size?: 'm' | 'l'
  /** @default 'filled' */
  variant?: 'filled' | 'text'
}

export function Counter({ value, size = 'm', variant = 'filled' }: CounterProps) {
  return <span className="blank-counter" data-size={size} data-variant={variant}>{value}</span>
}
