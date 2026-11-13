import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select } from './Select'
import type { SelectSize } from './Select'

const meta = {
  title: 'Blank/Components/Select',
  component: Select,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Select>

export default meta

const sizes = ['xs', 's', 'm'] as const satisfies readonly SelectSize[]

export const Variants: StoryObj<typeof Select> = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'var(--blank-spacing-24)' }}>
      {sizes.map(size => (
        <Select key={size} size={size} aria-label={`Currency, ${size.toUpperCase()}`} defaultValue="EUR">
          <option value="EUR">EUR</option>
          <option value="CZK">CZK</option>
          <option value="USD">USD</option>
        </Select>
      ))}
      <Select aria-label="Unavailable currency" disabled>
        <option value="EUR">EUR</option>
      </Select>
    </div>
  ),
}
