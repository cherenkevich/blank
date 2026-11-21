import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { paletteColors } from '../paletteColors'
import type { IconName } from '../Icon/Icon'
import { FeaturedIcon } from './FeaturedIcon'

const meta = {
  title: 'Blank/Components/Featured Icon',
  // Preserve links to this story from before the rename.
  id: 'blank-components-iconview',
  component: FeaturedIcon,
  parameters: { layout: 'centered', controls: { disable: true } },
  args: { name: 'home' },
} satisfies Meta<typeof FeaturedIcon>

export default meta
type Story = StoryObj<typeof meta>

const colors = [undefined, 'black', 'neutral', ...paletteColors] as const
const icons = [
  'map-pin', 'home', 'globe', 'heart', 'bookmark', 'suitcase-work',
  'star', 'bell', 'lightning', 'airplane', 'sun', 'moon',
] satisfies IconName[]

function FeaturedIconDemo() {
  const [names] = useState(() => {
    const available = [...icons]
    return colors.map(() => available.splice(Math.floor(Math.random() * available.length), 1)[0])
  })

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--blank-spacing-16)' }}>
      {colors.map((color, index) => (
        <div key={color ?? 'secondary'} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--blank-spacing-8)' }}>
          <FeaturedIcon name={names[index]} size={40} color={color} />
          <FeaturedIcon name={names[index]} size={56} color={color} />
          <FeaturedIcon name={names[index]} size={72} color={color} />
        </div>
      ))}
    </div>
  )
}

export const Variants: Story = { name: 'Featured Icon', render: () => <FeaturedIconDemo /> }
