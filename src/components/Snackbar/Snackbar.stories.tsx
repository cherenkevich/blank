import { useState } from 'react'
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
  const [dismissed, setDismissed] = useState<string[]>([])
  const [openDetails, setOpenDetails] = useState<string | null>(null)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--blank-spacing-24)' }}>
      {layouts.map(layout => (
        <section key={layout} aria-label={layout} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--blank-spacing-12)' }}>
          {combinations.flatMap(({ icon, action, description }) => (action ? [false] : [false, true]).map(dismissible => {
            const id = `${layout}-${icon}-${action}-${description}-${dismissible}`
            if (dismissed.includes(id)) return null
            const detail = layout === 'hug'
              ? 'Share feedback as you review.'
              : 'Leave feedback directly on the design. Your team can reply in the same thread.'
            const expanded = openDetails === id
            const detailsId = `snackbar-details-${id}`
            return (
              <Snackbar
                key={id}
                layout={layout}
                fit="relaxed"
                title="Commenting is off"
                description={description || expanded ? (
                  <>
                    {description && detail}
                    {expanded && <div id={detailsId}>Only project owners can turn commenting back on.</div>}
                  </>
                ) : undefined}
                leading={icon && <Icon name="circle-info" variant="stroke" />}
                onDismiss={dismissible ? () => setDismissed(current => [...current, id]) : undefined}
                actions={action && (
                  <GhostButton
                    className="blank-touch-target"
                    label={expanded ? 'Hide' : 'View'}
                    hasChevron={false}
                    aria-expanded={expanded}
                    aria-controls={expanded ? detailsId : undefined}
                    onClick={() => setOpenDetails(current => current === id ? null : id)}
                  />
                )}
              />
            )
          }))}
        </section>
      ))}
    </div>
  )
}

export const Variants: StoryObj<typeof meta> = {
  render: () => <Examples />,
}
