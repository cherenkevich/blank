import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from './Checkbox'

const meta = {
  title: 'Blank/Components/Checkbox',
  component: Checkbox,
  parameters: { layout: 'centered' },
  args: { label: 'Email updates' },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

function CheckboxVariants() {
  const [mixed, setMixed] = useState(true)
  const [invalidMixed, setInvalidMixed] = useState(true)

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--blank-spacing-8)' }}>
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Mixed" indeterminate={mixed} onChange={() => setMixed(false)} />
      <Checkbox label="Invalid unchecked" invalid />
      <Checkbox label="Invalid checked" invalid defaultChecked />
      <Checkbox label="Invalid mixed" invalid indeterminate={invalidMixed} onChange={() => setInvalidMixed(false)} />
      <Checkbox label="Disabled unchecked" disabled />
      <Checkbox label="Disabled checked" disabled defaultChecked />
      <Checkbox label="Disabled mixed" disabled indeterminate />
    </div>
  )
}

export const Variants: Story = {
  name: 'Checkbox',
  render: () => <CheckboxVariants />,
}
