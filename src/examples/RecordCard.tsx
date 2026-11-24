import type { ReactNode } from 'react'
import { Image } from '../components/Image/Image'
import './RecordCollection.css'

export type RecordCardProps = {
  coverSrc: string
  coverAlt: string
  title: string
  details?: string
  badges?: ReactNode
}

export function RecordCard({ coverSrc, coverAlt, title, details, badges }: RecordCardProps) {
  return (
    <article className="record-card">
      <div className="record-card__cover">
        <Image src={coverSrc} alt={coverAlt} size="full-width" ratio={1} />
        {badges && <div className="record-card__badges">{badges}</div>}
      </div>
      <h2 className="record-card__title">{title}</h2>
      {details && <p className="record-card__details">{details}</p>}
    </article>
  )
}
