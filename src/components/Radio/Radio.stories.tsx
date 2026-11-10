import type { Meta, StoryObj } from '@storybook/react-vite'
import { Radio } from './Radio'

const meta = {
  title: 'Blank/Components/Radio',
  component: Radio,
  args: { label: 'Email', name: 'contact', value: 'email' },
} satisfies Meta<typeof Radio>

export default meta
type Story = StoryObj<typeof meta>

function RadioGroup() {
  return (
    <fieldset>
      <legend>Contact preference</legend>
      <div><Radio name="preference" value="email" label="Email" defaultChecked /></div>
      <div><Radio name="preference" value="phone" label="Phone" /></div>
      <div><Radio name="preference" value="mail" label="Postal mail" disabled /></div>
    </fieldset>
  )
}

export const Variants: Story = {
  render: () => (
    <div style={{ background: 'var(--blank-color-layer-page)', padding: 'var(--blank-spacing-16)', display: 'grid', justifyItems: 'start', gap: 'var(--blank-spacing-8)' }}>
      <Radio name="enabled" value="off" label="Unselected" />
      <Radio name="enabled" value="on" label="Selected" defaultChecked />
      <Radio name="disabled" value="off" label="Disabled unselected" disabled />
      <Radio name="disabled" value="on" label="Disabled selected" disabled defaultChecked />
      <RadioGroup />
    </div>
  ),
}
