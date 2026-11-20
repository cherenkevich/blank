import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import { Image } from '../Image/Image'
import cover from '../../storybook/assets/images/poster.png'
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

  return (
    <div className="blank-snackbar-demo" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--blank-spacing-24)' }}>
      {layouts.map(layout => (
        <section key={layout} aria-label={layout} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', justifyItems: 'start', gap: 'var(--blank-spacing-12)' }}>
          <Snackbar
            layout={layout}
            title="Cover updated"
            description="Your new cover is live."
            leading={<Image src={cover} alt="" size={48} />}
          />
          {combinations.flatMap(({ icon, action, description }) => (action ? [false] : [false, true]).map(dismissible => {
            const id = `${layout}-${icon}-${action}-${description}-${dismissible}`
            if (dismissed.includes(id)) return null
            const detail = layout === 'hug'
              ? 'Share feedback as you review.'
              : 'Leave feedback directly on the design. Your team can reply in the same thread.'
            const hasActionIcon = icon && description && layout !== 'hug'
            return (
              <Snackbar
                key={id}
                layout={layout}
                fit="relaxed"
                title="Commenting is off"
                titleBadge={(icon && action && description) || (!icon && !description && dismissible)
                  ? { label: 'Beta' }
                  : undefined}
                description={description ? detail : undefined}
                leading={icon && <Icon name="circle-info" variant="stroke" />}
                onDismiss={dismissible ? () => setDismissed(current => [...current, id]) : undefined}
                actions={action && (
                  <>
                    <GhostButton
                      className="blank-touch-target"
                      label="View"
                      trailingIcon={hasActionIcon && <Icon name="eye-open" variant="stroke" />}
                      hasChevron={false}
                    />
                    {hasActionIcon && layout === 'vertical' && (
                      <GhostButton
                        className="blank-touch-target"
                        label="Dismiss"
                        hasChevron={false}
                      />
                    )}
                  </>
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
  name: 'Snackbar',
  render: () => <Examples />,
}
