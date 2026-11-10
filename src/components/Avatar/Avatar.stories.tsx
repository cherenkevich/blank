import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from './Avatar'
import { avatarColors } from './avatarColors'
import portrait from './fixtures/portrait.jpg'

const meta = {
  title: 'Blank/Components/Avatar',
  component: Avatar,
  parameters: { layout: 'centered' },
  args: { name: 'Alex Carter', src: portrait },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>


const sizes = ['xl', 'l', 'm', 's'] as const

function AvatarMatrix() {
  const [color] = useState(() => avatarColors[Math.floor(Math.random() * avatarColors.length)])
  const rows = [
    { src: portrait },
    {},
    { tone: 'always-inverted' },
    { tone: color },
    { src: portrait, hasBorder: true },
  ] as const

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', placeItems: 'center', gap: 'var(--blank-spacing-16)' }}>
      {rows.flatMap((props, row) => sizes.map(size => (
        <Avatar key={`${row}-${size}`} name="Alex Carter" size={size} {...props} />
      )))}
    </div>
  )
}

export const Variants: Story = { render: () => <AvatarMatrix /> }
