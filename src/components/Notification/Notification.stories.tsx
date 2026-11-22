import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { GhostButton } from '../GhostButton/GhostButton'
import { Notification } from './Notification'
import type { NotificationTone } from './Notification'

const meta = {
  title: 'Blank/Components/Notification',
  component: Notification,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Notification>

export default meta

const examples = [
  { tone: 'neutral', title: 'Maintenance scheduled', description: 'The workspace will be offline Sunday from 02:00 to 03:00.' },
  { tone: 'warning', title: 'Storage is almost full', description: 'You’ve used 90% of your workspace storage.' },
  { tone: 'critical', title: 'Backup failed', description: 'Your latest changes haven’t been backed up.' },
  { tone: 'positive', title: 'Backup complete', description: 'Your latest changes are backed up.' },
] satisfies { tone: NotificationTone; title: string; description: string }[]

function Examples() {
  const [dismissed, setDismissed] = useState<NotificationTone[]>([])
  const visible = examples.filter(({ tone }) => !dismissed.includes(tone))

  return (
    <div className="blank-notification-demo">
      {visible.map(({ tone, title, description }) => (
        <Notification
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
    </div>
  )
}

export const Variants: StoryObj = {
  name: 'Notification',
  render: () => <Examples />,
}
