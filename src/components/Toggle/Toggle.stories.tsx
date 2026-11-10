import type { Meta, StoryObj } from '@storybook/react-vite'
import { Toggle } from './Toggle'

const meta = {
  title: 'Blank/Components/Toggle',
  component: Toggle,
  parameters: { layout: 'centered' },
  args: { label: 'Email notifications' },
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = {
  args: { size: 's' },
}

export const WithoutVisibleLabel: Story = {
  args: { label: undefined, 'aria-label': 'Email notifications' },
}

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-24)' }}>
      {(['light', 'dark'] as const).map(theme => (
        <div key={theme} data-theme={theme} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, auto)',
          gap: 'var(--blank-spacing-12)',
          padding: 'var(--blank-spacing-16)',
          background: 'var(--blank-color-layer-page)',
        }}>
          {(['m', 's'] as const).map(size => (
            <div key={size} style={{ display: 'grid', gap: 'var(--blank-spacing-8)' }}>
              <Toggle size={size} label="Off" />
              <Toggle size={size} label="On" defaultChecked />
              <Toggle size={size} label="Disabled off" disabled />
              <Toggle size={size} label="Disabled on" disabled defaultChecked />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
}
