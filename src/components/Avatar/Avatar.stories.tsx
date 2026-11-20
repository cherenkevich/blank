import { useState } from 'react'
import type { CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from './Avatar'
import type { AvatarProps } from './Avatar'
import portrait1 from '../../storybook/assets/portraits/portrait-01.jpg'
import portrait2 from '../../storybook/assets/portraits/portrait-02.jpg'
import portrait3 from '../../storybook/assets/portraits/portrait-03.jpg'
import portrait4 from '../../storybook/assets/portraits/portrait-04.jpg'

const portraits = [portrait1, portrait2, portrait3, portrait4]
const portraitOptions = {
  Random: 'random',
  'Portrait 1': portrait1,
  'Portrait 2': portrait2,
  'Portrait 3': portrait3,
  'Portrait 4': portrait4,
}

const meta = {
  title: 'Blank/Components/Avatar',
  component: Avatar,
  parameters: { layout: 'centered' },
  args: { name: 'Alex Carter', src: 'Random' },
  argTypes: {
    src: {
      name: 'Portrait',
      control: 'select',
      options: Object.keys(portraitOptions),
      mapping: portraitOptions,
    },
  },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

const sizes = ['xl', 'l', 'm', 's'] as const
const statuses = [
  { tone: 'positive', label: 'Online' },
  { tone: 'neutral-primary', label: 'Offline' },
  { tone: 'attention', label: 'Do not disturb' },
] satisfies NonNullable<AvatarProps['status']>[]
const iconStatuses = [
  { kind: 'icon', icon: 'user', color: 'purple', label: 'New follower' },
  { kind: 'icon', icon: 'arrow-share-left', color: 'cyan', label: 'Replied' },
  { kind: 'icon', icon: 'heart', color: 'pink', label: 'Liked' },
] satisfies NonNullable<AvatarProps['status']>[]
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const matrixStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(var(--blank-spacing-40), 1fr))',
  alignItems: 'center',
  justifyItems: 'start',
  gap: 'var(--blank-spacing-16)',
} satisfies CSSProperties

function randomInitials() {
  const length = Math.random() < 0.5 ? 1 : 2
  return Array.from({ length }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
}

function AvatarMatrix({ name, src }: AvatarProps) {
  const [randomPortrait] = useState(() => portraits[Math.floor(Math.random() * portraits.length)])
  const portrait = src === 'random' ? randomPortrait : src
  const [initials] = useState(randomInitials)
  const rows = [
    { src: portrait },
    {},
    { tone: 'always-inverted' },
    { tone: 'auto', initials },
    { src: portrait, hasBorder: true },
  ] as const

  return (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-24)' }}>
      <div style={matrixStyle}>
        {rows.flatMap((props, row) => sizes.map(size => (
          <Avatar key={`${row}-${size}`} name={name} size={size} {...props} />
        )))}
      </div>
      <div style={matrixStyle}>
        {statuses.flatMap(status => sizes.map(size => (
          <Avatar key={`${status.tone}-${size}`} name={name} src={portrait} size={size} status={status} />
        )))}
        {sizes.map(size => (
          <Avatar key={size} name={name} size={size} status={statuses[0]} />
        ))}
      </div>
      <div style={matrixStyle}>
        {iconStatuses.map(status => (
          <Avatar key={status.icon} name={name} src={portrait} status={status} />
        ))}
        <Avatar name={name} status={iconStatuses[0]} />
      </div>
    </div>
  )
}

export const Variants: Story = { name: 'Avatar', render: args => <AvatarMatrix {...args} /> }
