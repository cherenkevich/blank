import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import { Image } from '../Image/Image'
import cover from '../../storybook/assets/images/poster.png'
import { Snackbar } from './Snackbar'
import type { SnackbarTone } from './Snackbar'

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
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--blank-spacing-24)' }}>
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

const noticeExamples = [
  { tone: 'neutral', title: 'Maintenance scheduled', description: 'The workspace will be offline Sunday from 02:00 to 03:00.' },
  { tone: 'warning', title: 'Storage is almost full', description: 'You’ve used 90% of your workspace storage.' },
  { tone: 'critical', title: 'Backup failed', description: 'Your latest changes haven’t been backed up.' },
  { tone: 'positive', title: 'Backup complete', description: 'Your latest changes are backed up.' },
] satisfies { tone: SnackbarTone; title: string; description: string }[]

function InlineNotices() {
  const [dismissed, setDismissed] = useState<SnackbarTone[]>([])
  const visible = noticeExamples.filter(({ tone }) => !dismissed.includes(tone))

  return (
    <section aria-label="Inline notices" style={{ display: 'grid', justifyItems: 'start', gap: 'var(--blank-spacing-12)' }}>
      {visible.map(({ tone, title, description }) => (
        <Snackbar
          key={tone}
          tone={tone}
          title={title}
          description={description}
          actions={
            <GhostButton
              className="blank-touch-target"
              label="Dismiss"
              hasChevron={false}
              onClick={() => setDismissed(current => [...current, tone])}
            />
          }
        />
      ))}
      {dismissed.length > 0 && (
        <GhostButton label="Restore examples" hasChevron={false} onClick={() => setDismissed([])} />
      )}
    </section>
  )
}

export const Variants: StoryObj<typeof meta> = {
  name: 'Snackbar',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-24)' }}>
      <InlineNotices />
      <Examples />
    </div>
  ),
}
