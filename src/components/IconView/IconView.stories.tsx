import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { paletteColors } from '../../tokens/paletteColors'
import type { IconName } from '../Icon/Icon'
import { IconView } from './IconView'

const meta = {
  title: 'Blank/Components/IconView',
  component: IconView,
  parameters: { layout: 'centered', controls: { disable: true } },
  args: { name: 'home' },
} satisfies Meta<typeof IconView>

export default meta
type Story = StoryObj<typeof meta>

const colors = [undefined, 'black', 'neutral', ...paletteColors] as const
const icons = [
  'map-pin', 'home', 'globe', 'heart', 'bookmark', 'suitcase-work',
  'star', 'bell', 'lightning', 'airplane', 'sun', 'moon',
] satisfies IconName[]

function IconViewDemo() {
  const [names] = useState(() => {
    const available = [...icons]
    return colors.map(() => available.splice(Math.floor(Math.random() * available.length), 1)[0])
  })

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'var(--blank-spacing-16)' }}>
      {colors.map((color, index) => (
        <div key={color ?? 'secondary'} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 'var(--blank-spacing-8)' }}>
          <IconView name={names[index]} size={40} color={color} />
          <IconView name={names[index]} size={56} color={color} />
          <IconView name={names[index]} size={64} color={color} />
          <IconView name={names[index]} size={96} color={color} />
        </div>
      ))}
    </div>
  )
}

export const Variants: Story = { render: () => <IconViewDemo /> }
