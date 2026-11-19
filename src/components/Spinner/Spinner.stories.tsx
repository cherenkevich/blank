import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner } from './Spinner'
import { spinnerSizes } from './sizes'
import type { SpinnerSize } from './sizes'

const meta = {
  title: 'Blank/Components/Spinner',
  component: Spinner,
  parameters: { layout: 'centered' },
  args: { size: 'm', tone: 'default', label: 'Loading' },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  name: 'Spinner',
  render: () => (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(2, auto)',
      justifyContent: 'start',
      alignItems: 'center',
      justifyItems: 'start',
      gap: 'var(--blank-spacing-16)',
    }}>
      {(Object.keys(spinnerSizes) as SpinnerSize[]).flatMap(size => [
        <Spinner key={`${size}-default`} size={size} decorative />,
        <Spinner key={`${size}-neutral`} size={size} tone="neutral" decorative />,
      ])}
    </div>
  ),
}
