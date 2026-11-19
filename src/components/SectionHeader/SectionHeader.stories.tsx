import { useId, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import { ListItem } from '../ListItem/ListItem'
import { MenuItem, MenuPopup, MenuRoot, MenuTrigger } from '../Menu/Menu'
import { SectionHeader } from './SectionHeader'
import type { SectionHeaderAccessories } from './SectionHeader'
import './SectionHeader.stories.css'

const meta = {
  title: 'Blank/Components/Section Header',
  id: 'blank-components-section-header',
  component: SectionHeader,
  parameters: { layout: 'padded', componentDemoPadding: 'none', controls: { disable: true } },
} satisfies Meta<typeof SectionHeader>

export default meta
type Story = StoryObj<typeof meta>

function icon(name: IconName) {
  return { kind: 'icon', props: { name, variant: 'stroke' } } as const
}

const dot = { kind: 'marker', props: { kind: 'dot', size: 'xs', label: 'New' } } as const
const count = { kind: 'marker', props: { kind: 'count', size: 's', value: 3, label: '3 updates' } } as const
const pinned = { kind: 'badge', props: { size: 's', label: 'Pinned' } } as const
const shared = { kind: 'badge', props: { size: 's', label: 'Shared' } } as const

const groups: { key: string; rows: SectionHeaderAccessories[] }[] = [
  { key: 'text', rows: [{}, { trail: icon('bookmark') }, { trail: count }, { trail: shared }] },
  { key: 'icon', rows: [{ lead: icon('calendar-days') }, { lead: icon('bell'), trail: count }, { lead: icon('file-text'), trail: shared }] },
  { key: 'indicator', rows: [{ lead: dot }, { lead: dot, trail: icon('cloud-check') }, { lead: dot, trail: count }, { lead: dot, trail: shared }] },
  { key: 'badge', rows: [{ lead: pinned }, { lead: pinned, trail: icon('map-pin') }, { lead: pinned, trail: count }] },
]

function MoreCollections({ title, iconName, hasChevron }: { title: string; iconName: IconName; hasChevron: boolean }) {
  const contentId = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <div>
      <SectionHeader
        lead={icon(iconName)}
        action={
          <GhostButton
            className="blank-touch-target"
            label={expanded ? 'See less' : 'See more'}
            hasChevron={hasChevron}
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded(value => !value)}
          />
        }
      >
        {title}
      </SectionHeader>
      <div id={contentId} hidden={!expanded}>
        <ListItem primary="Travel guides" separator />
        <ListItem primary="Weekend plans" />
      </div>
    </div>
  )
}

function SharedCollections() {
  const [descending, setDescending] = useState(false)
  const names = descending ? ['Reading list', 'Design references'] : ['Design references', 'Reading list']

  return (
    <MenuRoot>
      <div>
        <SectionHeader
          trail={shared}
          action={
            <MenuTrigger
              render={
                <button
                  type="button"
                  className="blank-icon-action blank-touch-target"
                  aria-label="More options for shared collections"
                >
                  <Icon name="dot-grid-1x3-horizontal-tight" variant="fill" />
                </button>
              }
            />
          }
        >
          Shared collections
        </SectionHeader>
        {names.map((name, index) => <ListItem key={name} primary={name} separator={index === 0} />)}
      </div>
      <MenuPopup>
        <MenuItem label="Sort A–Z" onClick={() => setDescending(false)} />
        <MenuItem label="Sort Z–A" onClick={() => setDescending(true)} />
      </MenuPopup>
    </MenuRoot>
  )
}

export const Variants: Story = {
  name: 'Section Header',
  args: { children: 'Saved collections' },
  render: ({ children }) => (
    <div className="blank-section-header-demo">
      <MoreCollections title="Saved collections" iconName="folder-1" hasChevron />
      <MoreCollections title="Recently viewed collections" iconName="clock" hasChevron={false} />
      <SharedCollections />
      {groups.map(({ key, rows }) => (
        <div key={key}>
          {rows.map(row => (
            <SectionHeader key={row.trail?.kind ?? 'text'} {...row}>
              {children}
            </SectionHeader>
          ))}
        </div>
      ))}
    </div>
  ),
}
