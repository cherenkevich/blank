import './Counter.css'

export type CounterProps = {
  value: number
  size?: 'm' | 'l'
}

export function Counter({ value, size = 'm' }: CounterProps) {
  return <span className="blank-counter" data-size={size}>{value}</span>
}
