import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner, SpinnerProvider } from './Spinner'
import { spinnerSizes } from './sizes'
import type { SpinnerSize } from './sizes'

const meta = {
  title: 'Blank/Components/Spinner',
  component: Spinner,
  parameters: { layout: 'centered' },
  args: { size: 'm', tone: 'neutral', label: 'Loading' },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

function SpinnerSizes() {
  return (
    <div style={{
      display: 'grid',
      justifyContent: 'start',
      alignItems: 'center',
      justifyItems: 'start',
      gap: 'var(--blank-spacing-16)',
    }}>
      {(Object.keys(spinnerSizes) as SpinnerSize[]).map(size => (
        <Spinner key={size} size={size} decorative />
      ))}
    </div>
  )
}

export const Variants: Story = {
  name: 'Spinner',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--blank-spacing-40)' }}>
      <SpinnerProvider variant="ring">
        <SpinnerSizes />
      </SpinnerProvider>
      <SpinnerSizes />
    </div>
  ),
}
