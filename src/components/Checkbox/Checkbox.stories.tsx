import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from './Checkbox'

const meta = {
  title: 'Blank/Components/Checkbox',
  component: Checkbox,
  args: { label: 'Email updates' },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function SelectionExample() {
  const [email, setEmail] = useState(true)
  const [sms, setSms] = useState(false)

  return (
    <fieldset>
      <legend>Updates</legend>
      <div><Checkbox label="Select all" checked={email && sms} indeterminate={email !== sms} onChange={event => {
        setEmail(event.currentTarget.checked)
        setSms(event.currentTarget.checked)
      }} /></div>
      <div><Checkbox label="Email" checked={email} onChange={event => setEmail(event.currentTarget.checked)} /></div>
      <div><Checkbox label="SMS" checked={sms} onChange={event => setSms(event.currentTarget.checked)} /></div>
    </fieldset>
  )
}

export const MixedSelection: Story = { render: () => <SelectionExample /> }

export const Variants: Story = {
  render: () => (
    <>
      {(['light', 'dark'] as const).map(theme => (
        <div key={theme} data-theme={theme} style={{ background: 'var(--blank-color-layer-page)', padding: 'var(--blank-spacing-16)', display: 'grid', justifyItems: 'start', gap: 'var(--blank-spacing-8)' }}>
          <Checkbox label="Unchecked" />
          <Checkbox label="Checked" defaultChecked />
          <Checkbox label="Mixed" indeterminate />
          <Checkbox label="Disabled unchecked" disabled />
          <Checkbox label="Disabled checked" disabled defaultChecked />
          <Checkbox label="Disabled mixed" disabled indeterminate />
        </div>
      ))}
    </>
  ),
}
