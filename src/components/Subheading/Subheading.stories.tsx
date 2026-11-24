import { useId, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import { ListItem } from '../ListItem/ListItem'
import { MenuItem, MenuPopup, MenuRoot, MenuTrigger } from '../Menu/Menu'
import { Subheading } from './Subheading'
import type { SubheadingAccessories, SubheadingProps } from './Subheading'
import './Subheading.stories.css'

const meta = {
  title: 'Blank/Components/Subheading',
  id: 'blank-components-subheading',
  component: Subheading,
  parameters: { layout: 'padded', componentDemoPadding: 'none', controls: { disable: true } },
} satisfies Meta<typeof Subheading>

export default meta
type Story = StoryObj<typeof meta>

function icon(name: IconName) {
  return { kind: 'icon', props: { name, variant: 'stroke' } } as const
}

const dot = { kind: 'marker', props: { kind: 'dot', size: 'xs', label: 'New' } } as const
const count = { kind: 'marker', props: { kind: 'count', size: 's', value: 3, label: '3 updates' } } as const
const pinned = { kind: 'badge', props: { size: 's', label: 'Pinned' } } as const
const shared = { kind: 'badge', props: { size: 's', label: 'Shared' } } as const

const groups: { key: string; rows: SubheadingAccessories[] }[] = [
  { key: 'text', rows: [{}, { trail: icon('bookmark') }, { trail: count }, { trail: shared }] },
  { key: 'icon', rows: [{ lead: icon('calendar-days') }, { lead: icon('bell'), trail: count }, { lead: icon('file-text'), trail: shared }] },
  { key: 'indicator', rows: [{ lead: dot }, { lead: dot, trail: icon('cloud-check') }, { lead: dot, trail: count }, { lead: dot, trail: shared }] },
  { key: 'badge', rows: [{ lead: pinned }, { lead: pinned, trail: icon('map-pin') }, { lead: pinned, trail: count }] },
]

function MoreCollections({ title, iconName, hasChevron, typography }: {
  title: string
  iconName?: IconName
  hasChevron: boolean
} & Pick<SubheadingProps, 'typography'>) {
  const contentId = useId()
  const [expanded, setExpanded] = useState(false)
  const accessories: SubheadingAccessories = iconName ? { lead: icon(iconName) } : {}

  return (
    <div>
      <Subheading
        typography={typography}
        {...accessories}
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
      </Subheading>
      <div id={contentId} hidden={!expanded}>
        <ListItem primary="Travel guides" separator />
        <ListItem primary="Weekend plans" />
      </div>
    </div>
  )
}

function TagsDisclosure() {
  const contentId = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <div>
      <Subheading
        as="h3"
        typography="h3"
        hasSeparator={false}
        action={
          <Icon
            className="blank-subheading-demo__disclosure"
            name="chevron-down-medium"
            variant="stroke"
            aria-label="Tags"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded(value => !value)}
          />
        }
      >
        Tags
      </Subheading>
      <div id={contentId} hidden={!expanded}>
        <ListItem primary="Personal" separator />
        <ListItem primary="Work" />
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
        <Subheading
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
        </Subheading>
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
  name: 'Subheading',
  args: { children: 'Saved collections' },
  render: ({ children }) => (
    <div className="blank-subheading-demo">
      <MoreCollections title="Saved collections" iconName="folder-1" hasChevron />
      <MoreCollections title="My Collection" typography="h2" hasChevron={false} />
      <TagsDisclosure />
      <SharedCollections />
      {groups.map(({ key, rows }) => (
        <div key={key}>
          {rows.map(row => (
            <Subheading key={row.trail?.kind ?? 'text'} {...row}>
              {children}
            </Subheading>
          ))}
        </div>
      ))}
    </div>
  ),
}
