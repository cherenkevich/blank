import './Date.css'

export type DateProps = {
  month: string
  day: number
}

export function Date({ month, day }: DateProps) {
  return (
    <span className="blank-date">
      <span className="blank-date__month">{month}</span>{' '}
      <span className="blank-date__day">{day}</span>
    </span>
  )
}
