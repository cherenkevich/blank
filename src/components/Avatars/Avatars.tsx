import { Avatar } from '../Avatar/Avatar'
import type { AvatarProps } from '../Avatar/Avatar'
import './Avatars.css'

type Person = Pick<AvatarProps, 'name' | 'src' | 'initials' | 'tone'> & { id: string }

export type AvatarsProps = {
  people: readonly Person[]
  size?: AvatarProps['size']
  label?: string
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
    <span className="blank-avatars" data-size={size} data-overflow={remaining > 0 || undefined} role="group" aria-label={label}>
      {visiblePeople.map(({ id, ...person }) => (
        <Avatar key={id} {...person} size={size} hasBorder />
      ))}
      {remaining > 0 && (
        <Avatar
          name={formatRemainingLabel(remaining)}
          initials={remaining > 99 ? '99+' : `+${remaining}`}
          size={size}
          hasBorder
        />
      )}
    </span>
  )
}
