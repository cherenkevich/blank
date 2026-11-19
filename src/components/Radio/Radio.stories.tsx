import type { Meta, StoryObj } from '@storybook/react-vite'
import { Radio } from './Radio'

const meta = {
  title: 'Blank/Components/Radio',
  component: Radio,
  parameters: { layout: 'centered' },
  args: { label: 'Email', name: 'contact', value: 'email' },
} satisfies Meta<typeof Radio>

export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  name: 'Radio',
  render: () => (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--blank-spacing-8)' }}>
      <Radio name="enabled" value="off" label="Unselected" />
      <Radio name="enabled" value="on" label="Selected" defaultChecked />
      <Radio name="invalid" value="off" label="Invalid unselected" invalid />
      <Radio name="invalid" value="on" label="Invalid selected" invalid defaultChecked />
      <Radio name="disabled" value="off" label="Disabled unselected" disabled />
      <Radio name="disabled" value="on" label="Disabled selected" disabled defaultChecked />
    </div>
  ),
}
