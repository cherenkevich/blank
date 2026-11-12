import type { Meta, StoryObj } from '@storybook/react-vite'
import { Date } from './Date'

const meta = {
  title: 'Blank/Components/Date',
  component: Date,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Date>

export default meta
type Story = StoryObj<typeof Date>

export const Example: Story = {
  name: 'Variants',
  args: { weekday: 'Sat', day: 26 },
}
