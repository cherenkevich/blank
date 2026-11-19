import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../Icon/Icon'
import { GhostButton } from './GhostButton'
import type { GhostButtonSize } from './GhostButton'

const meta = {
  title: 'Blank/Components/Ghost Button',
  id: 'blank-components-ghost-button',
  component: GhostButton,
  parameters: { layout: 'centered', controls: { disable: true } },
} satisfies Meta<typeof GhostButton>

export default meta
type Story = StoryObj<typeof GhostButton>

const sizes: GhostButtonSize[] = ['xs', 's', 'm']
const plus = <Icon name="circle-plus" variant="stroke" />

function Demo({ label }: { label: string }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-32)', inlineSize: 'min(400px, 100%)' }}>
      {sizes.map(size => (
        <div key={size} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--blank-spacing-16)' }}>
          <GhostButton label={label} size={size} />
          <GhostButton label="Edit" size={size} hasChevron={false} />
          <GhostButton label="Add" size={size} leadingIcon={plus} hasChevron={false} />
          <GhostButton label="Invite" size={size} trailingIcon={plus} hasChevron={false} />
          <GhostButton label="Share" size={size} disabled />
        </div>
      ))}
    </div>
  )
}

export const Examples: Story = {
  name: 'Ghost Button',
  args: { label: 'Details' },
  render: ({ label }) => <Demo label={label} />,
}
