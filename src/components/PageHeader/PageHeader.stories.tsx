import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { MenuItem, MenuPopup, MenuRoot, MenuTrigger } from '../Menu/Menu'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Blank/Components/Page Header',
  id: 'blank-components-page-header',
  component: PageHeader,
  parameters: { layout: 'padded', componentDemoPadding: 'none', controls: { disable: true } },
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

export const Variants: StoryObj<typeof meta> = {
  name: 'Page Header',
  args: { title: 'Design references for the next release' },
  render: ({ title }) => (
    <div>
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
    </div>
  ),
}
