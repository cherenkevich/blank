import type { Meta, StoryObj } from '@storybook/react-vite'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import { Snackbar } from './Snackbar'

const meta = {
  title: 'Blank/Components/Snackbar',
  component: Snackbar,
  parameters: { controls: { disable: true } },
  args: { title: 'Turn on this option' },
} satisfies Meta<typeof Snackbar>

export default meta

const layouts = ['vertical', 'horizontal', 'hug'] as const

const combinations = [
  { icon: true, action: true, description: true },
  { icon: false, action: true, description: true },
  { icon: true, action: false, description: true },
  { icon: true, action: true, description: false },
  { icon: true, action: false, description: false },
  { icon: false, action: true, description: false },
  { icon: false, action: false, description: true },
  { icon: false, action: false, description: false },
]

function Examples() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--blank-spacing-24)' }}>
      {layouts.map(layout => (
        <section key={layout} aria-label={layout} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--blank-spacing-12)' }}>
          {combinations.map(({ icon, action, description }) => {
            const id = `${layout}-${icon}-${action}-${description}`
            const detail = layout === 'hug'
              ? 'Share feedback as you review.'
              : 'Leave feedback directly on the design. Your team can reply in the same thread.'
            return (
              <Snackbar
                key={id}
                layout={layout}
                fit="relaxed"
                title="Commenting is off"
                description={description ? detail : undefined}
                leading={icon && <Icon name="circle-info" variant="stroke" />}
                actions={action && <GhostButton className="blank-touch-target" label="View" hasChevron={false} />}
              />
            )
          })}
        </section>
      ))}
    </div>
  )
}

export const Variants: StoryObj<typeof meta> = {
  render: () => <Examples />,
}
