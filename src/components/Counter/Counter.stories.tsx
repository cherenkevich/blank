import type { Meta, StoryObj } from '@storybook/react-vite'
import { Counter } from './Counter'

const meta = {
  title: 'Blank/Components/Counter',
  component: Counter,
  parameters: { layout: 'centered' },
  args: { value: 4 },
  argTypes: { size: { control: false }, variant: { control: false } },
} satisfies Meta<typeof Counter>

export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  name: 'Counter',
  render: ({ value }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--blank-spacing-16)' }}>
      <Counter value={value} size="m" />
      <Counter value={value} size="l" />
      <Counter value={value} size="m" variant="text" />
      <Counter value={value} size="l" variant="text" />
    </div>
  ),
}
