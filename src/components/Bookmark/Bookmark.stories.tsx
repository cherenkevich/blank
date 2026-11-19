import type { Meta, StoryObj } from '@storybook/react-vite'
import { Bookmark } from './Bookmark'

const meta = {
  title: 'Blank/Components/Bookmark',
  component: Bookmark,
  parameters: { layout: 'centered', controls: { disable: true } },
} satisfies Meta<typeof Bookmark>

export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  name: 'Bookmark',
  args: { 'aria-label': 'Bookmark article' },
  render: args => (
    <div className="blank-bookmark-demo" style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(2, auto)',
      gap: 'var(--blank-spacing-8)',
    }}>
      <Bookmark {...args} />
      <Bookmark aria-label="Bookmark guide" defaultChecked />
      <Bookmark aria-label="Bookmark report" disabled />
      <Bookmark aria-label="Bookmark notes" defaultChecked disabled />
    </div>
  ),
}
