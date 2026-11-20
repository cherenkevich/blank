import type { Meta, StoryObj } from '@storybook/react-vite'
import portrait1 from '../../storybook/assets/portraits/portrait-01.jpg'
import portrait2 from '../../storybook/assets/portraits/portrait-02.jpg'
import portrait3 from '../../storybook/assets/portraits/portrait-03.jpg'
import { Avatars } from './Avatars'
import type { AvatarsProps } from './Avatars'

const people = [
  { id: 'alex', name: 'Alex Carter', src: portrait1 },
  { id: 'ari', name: 'Ari Patel', src: portrait2 },
  { id: 'mia', name: 'Mia Chen', src: portrait3 },
  { id: 'nora', name: 'Nora Kim' },
  { id: 'sam', name: 'Sam Rivera' },
] satisfies AvatarsProps['people']

const meta = {
  title: 'Blank/Components/Avatars',
  component: Avatars,
  parameters: { layout: 'centered', controls: { disable: true } },
  args: { people },
} satisfies Meta<typeof Avatars>

export default meta
type Story = StoryObj<typeof meta>

const sizes = ['s', 'm', 'l', 'xl'] as const

export const Variants: Story = {
  name: 'Avatars',
  render: ({ people }) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, auto)', alignItems: 'center', justifyItems: 'start', gap: 'var(--blank-spacing-24)' }}>
      {sizes.flatMap(size => [
        <Avatars key={size} people={people.slice(0, 3)} size={size} />,
        <Avatars key={`${size}-overflow`} people={people} size={size} />,
      ])}
    </div>
  ),
}
