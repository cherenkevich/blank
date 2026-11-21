import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import { MenuItem, MenuPopup, MenuRoot, MenuTrigger } from '../Menu/Menu'
import { Separator } from '../Separator/Separator'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Blank/Components/Page Header',
  id: 'blank-components-page-header',
  component: PageHeader,
  parameters: { layout: 'padded', componentDemoPadding: 'none', componentDemoFullWidth: true, controls: { disable: true } },
} satisfies Meta<typeof PageHeader>

export default meta

function CollectionHeader({ title }: { title: string }) {
  const [showCollection, setShowCollection] = useState(true)
  const [saved, setSaved] = useState(false)
  const [pinned, setPinned] = useState(false)

  if (!showCollection) {
    return (
      <div>
        <PageHeader as="h2" title="Collections" description="Browse and organize your design references." />
        <div style={{ paddingInline: 'var(--blank-spacing-24)' }}>
          <Button label="Open collection" onClick={() => setShowCollection(true)} />
        </div>
      </div>
    )
  }

  return (
    <PageHeader
      as="h2"
      title={title}
      description="Examples, notes, and patterns to revisit before the next release."
      badge={{ label: pinned ? 'Pinned' : 'Shared' }}
      toolbarStart={
        <Button
          aria-label="Back to collections"
          variant="secondary"
          icon={<Icon name="arrow-left" variant="stroke" />}
          onClick={() => setShowCollection(false)}
        />
      }
      toolbarEnd={
        <>
          <Button
            label={saved ? 'Unsave' : 'Save'}
            variant={saved ? 'secondary' : 'primary'}
            onClick={() => setSaved(value => !value)}
          />
          <MenuRoot>
            <MenuTrigger
              render={
                <Button
                  aria-label="More collection actions"
                  variant="secondary"
                  icon={<Icon name="dot-grid-1x3-horizontal-tight" variant="fill" />}
                />
              }
            />
            <MenuPopup>
              <MenuItem label={pinned ? 'Unpin collection' : 'Pin collection'} onClick={() => setPinned(value => !value)} />
            </MenuPopup>
          </MenuRoot>
        </>
      }
    />
  )
}

function ActivityHeader() {
  const [showActivity, setShowActivity] = useState(true)

  if (!showActivity) {
    return (
      <div>
        <PageHeader as="h2" size="m" title="Project" />
        <div style={{ paddingInline: 'var(--blank-spacing-24)' }}>
          <Button label="Open release activity" onClick={() => setShowActivity(true)} />
        </div>
      </div>
    )
  }

  return (
    <PageHeader
      as="h2"
      size="m"
      title="Release activity"
      description="Changes to components and design tokens."
      toolbarStart={
        <Button
          aria-label="Back to project"
          variant="secondary"
          icon={<Icon name="arrow-left" variant="stroke" />}
          onClick={() => setShowActivity(false)}
        />
      }
    />
  )
}

function CompactHeaders() {
  const [message, setMessage] = useState('')

  return (
    <section aria-label="Compact page headers">
      <PageHeader compact as="h2" title="Settings" />
      <Separator variant="no-bleed" />
      <PageHeader
        compact as="h2" title="Release activity" description="November 2026"
        toolbarStart={<Icon name="arrow-left" variant="stroke" aria-label="Back to project" onClick={() => setMessage('Back to project')} />}
      />
      <Separator variant="no-bleed" />
      <PageHeader
        compact as="h2" title="Profile"
        toolbarEnd={<GhostButton label="Edit" hasChevron={false} onClick={() => setMessage('Edit profile')} />}
      />
      <Separator variant="no-bleed" />
      <PageHeader
        compact as="h2" title="Edit profile" description="Personal details"
        toolbarStart={<Icon name="cross-medium" variant="stroke" aria-label="Close editor" onClick={() => setMessage('Editor closed')} />}
        toolbarEnd={<GhostButton label="Done" hasChevron={false} onClick={() => setMessage('Profile saved')} />}
      />
      <Separator variant="no-bleed" />
      <PageHeader
        compact as="h2" title="Design references for the next release"
        description="Shared with the Product Design team"
        descriptionIcon={<Icon name="people-group-2" variant="stroke" />}
        toolbarStart={<Icon name="arrow-left" variant="stroke" aria-label="Back to collections" onClick={() => setMessage('Back to collections')} />}
        toolbarEnd={
          <>
            <Icon name="bookmark" variant="stroke" aria-label="Save collection" onClick={() => setMessage('Collection saved')} />
            <Icon name="share-os" variant="stroke" aria-label="Share collection" onClick={() => setMessage('Share collection')} />
          </>
        }
      />
      <Separator variant="no-bleed" />
      <PageHeader compact as="h2" title="Activity" badge={{ label: 'New' }} />
      <Separator variant="no-bleed" />
      <PageHeader compact as="h2" title="Inbox" badge={{ kind: 'dot', label: 'Unread messages' }} />
      <Separator variant="no-bleed" />
      <PageHeader
        compact as="h2" title="Release notes" description="November 2026"
        descriptionIcon={<Icon name="calendar-1" variant="stroke" />}
      />
      <Separator variant="no-bleed" />
      <PageHeader
        compact as="h2" title="Design references for the next release"
        badge={{ label: 'Draft', tone: 'filled' }}
        toolbarStart={<Icon name="arrow-left" variant="stroke" aria-label="Back to collections" onClick={() => setMessage('Back to collections')} />}
        toolbarEnd={<Icon name="bookmark" variant="stroke" aria-label="Save collection" onClick={() => setMessage('Collection saved')} />}
      />
      <p role="status" style={{ margin: 0 }}>{message}</p>
    </section>
  )
}

export const Variants: StoryObj<typeof meta> = {
  name: 'Page Header',
  args: { title: 'Design references for the next release' },
  render: ({ title }) => (
    <>
      <div style={{ maxInlineSize: 'var(--component-demo-max-width)', marginInline: 'auto' }}>
        <CollectionHeader title={title} />
        <PageHeader as="h2" title="Workspace settings" />
        <PageHeader as="h2" size="s" title="Notifications" badge={{ label: 'New' }} />
        <ActivityHeader />
        <PageHeader
          as="h2"
          size="m"
          title="Files shared with your team"
          description="Find designs and documents you can access."
          badge={{ label: 'Team' }}
        />
        <PageHeader as="h2" size="s" title="Privacy and access" description="Choose who can view this workspace." />
        <PageHeader as="h2" title="Product roadmap" badge={{ label: 'Draft' }} />
        {(['l', 'm', 's'] as const).map(size => (
          <PageHeader
            key={size}
            as="h2"
            size={size}
            title="Manage who can view and edit the design files shared with your team"
            description="Review access for team members, external collaborators, and anyone with a shared link."
          />
        ))}
      </div>
      <CompactHeaders />
    </>
  ),
}
