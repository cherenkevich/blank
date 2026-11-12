import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select } from './Select'

const meta = {
  title: 'Blank/Components/Select',
  component: Select,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Select>

export default meta

export const Variants: StoryObj<typeof Select> = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--blank-spacing-24)' }}>
      <Select aria-label="Currency" defaultValue="EUR">
        <option value="EUR">EUR</option>
        <option value="CZK">CZK</option>
        <option value="USD">USD</option>
      </Select>
      <Select aria-label="Unavailable currency" disabled>
        <option value="EUR">EUR</option>
      </Select>
    </div>
  ),
}
