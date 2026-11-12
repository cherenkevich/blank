import './Date.css'

export type DateProps = {
  weekday: string
  day: number
}

export function Date({ weekday, day }: DateProps) {
  return (
    <span className="blank-date">
      <span className="blank-date__weekday">{weekday}</span>{' '}
      <span className="blank-date__day">{day}</span>
    </span>
  )
}
