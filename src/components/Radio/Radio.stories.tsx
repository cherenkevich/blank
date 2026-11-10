import type { Meta, StoryObj } from '@storybook/react-vite'
import { Radio } from './Radio'

const meta = {
  title: 'Blank/Components/Radio',
  component: Radio,
  args: { label: 'Email', name: 'contact', value: 'email' },
} satisfies Meta<typeof Radio>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Group: Story = {
  render: () => (
    <fieldset>
      <legend>Contact preference</legend>
      <div><Radio name="preference" value="email" label="Email" defaultChecked /></div>
      <div><Radio name="preference" value="phone" label="Phone" /></div>
      <div><Radio name="preference" value="mail" label="Postal mail" disabled /></div>
    </fieldset>
  ),
}

export const States: Story = {
  render: () => (
    <>
      {(['light', 'dark'] as const).map(theme => (
        <div key={theme} data-theme={theme} style={{ background: 'var(--blank-color-layer-page)', padding: 'var(--blank-spacing-16)', display: 'grid', justifyItems: 'start', gap: 'var(--blank-spacing-8)' }}>
          <Radio name={theme + '-enabled'} value="off" label="Unselected" />
          <Radio name={theme + '-enabled'} value="on" label="Selected" defaultChecked />
          <Radio name={theme + '-disabled'} value="off" label="Disabled unselected" disabled />
          <Radio name={theme + '-disabled'} value="on" label="Disabled selected" disabled defaultChecked />
        </div>
      ))}
    </>
  ),
}
