import './Counter.css'

export type CounterProps = {
  value: number
  size?: 'm' | 'l'
  variant?: 'filled' | 'text'
}

export function Counter({ value, size = 'm', variant = 'filled' }: CounterProps) {
  return <span className="blank-counter" data-size={size} data-variant={variant}>{value}</span>
}
