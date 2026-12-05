import { Avatar } from '../Avatar/Avatar'
import type { AvatarProps } from '../Avatar/Avatar'
import './Avatars.css'

type Person = Pick<AvatarProps, 'name' | 'src' | 'initials' | 'tone'> & { id: string }

export type AvatarsProps = {
  people: readonly Person[]
  /** @default 'xl' */
  size?: AvatarProps['size']
  /** @default 'People' */
  label?: string
  /** @default count => `${count} more people` */
  formatRemainingLabel?: (count: number) => string
}

export function Avatars({
  people,
  size = 'xl',
  label = 'People',
  formatRemainingLabel = count => `${count} more people`,
}: AvatarsProps) {
  if (people.length === 0) return null

  const visiblePeople = people.slice(0, people.length > 3 ? 2 : 3)
  const remaining = people.length - visiblePeople.length

  return (
    <ul className="blank-avatars" data-size={size} role="list" aria-label={label}>
      {visiblePeople.map(({ id, ...person }) => (
        <li className="blank-avatars__item" key={id}>
          <Avatar {...person} size={size} hasBorder />
        </li>
      ))}
      {remaining > 0 && (
        <li className="blank-avatars__item blank-avatars__item--overflow">
          <span className="blank-avatars__remaining-label">{formatRemainingLabel(remaining)}</span>
          <Avatar name="" initials={remaining > 99 ? '99+' : `+${remaining}`} size={size} hasBorder decorative />
        </li>
      )}
    </ul>
  )
}
