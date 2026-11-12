import type { Meta, StoryObj } from '@storybook/react-vite'
import { Separator } from './Separator'
import type { SeparatorVariant } from './Separator'

const meta = {
  title: 'Blank/Components/Separator',
  component: Separator,
  parameters: { layout: 'padded', componentDemoPadding: 'none', controls: { disable: true } },
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof Separator>

const variants = [
  ['no-bleed', 'No bleed'],
  ['full-width', 'Full-width'],
  ['left-20', 'Left: 20px'],
  ['left-36', 'Left: 36px'],
] satisfies [SeparatorVariant, string][]

export const Variants: Story = {
  render: () => (
    <div style={{ maxInlineSize: 390 }}>
      {variants.map(([variant, label]) => (
        <div key={variant}>
          <div style={{ padding: 'var(--blank-spacing-12) var(--blank-spacing-24)' }}>{label}</div>
          <Separator variant={variant} />
        </div>
      ))}
    </div>
  ),
}
