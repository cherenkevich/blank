import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../Button/Button'
import { Badge } from '../Badge/Badge'
import { ListItem } from '../ListItem/ListItem'
import { fn } from 'storybook/test'
import { MenuToolbar, MenuItem, MenuPopup, MenuRoot, MenuSeparator, MenuTrigger } from './Menu'
import './Menu.stories.css'

const meta = {
  title: 'Blank/Components/Menu',
  component: MenuPopup,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof MenuPopup>

export default meta
type Story = StoryObj<typeof MenuPopup>

const selectItem = fn()

const examples = [
  <>
    <MenuItem label="Aleksey Cherenkevich" secondary="@cherenkevich" avatar={{}} onClick={selectItem} />
    <MenuSeparator />
    <MenuItem label="Inbox" indicator={{ kind: 'count', size: 's', value: 3, label: '3 unread messages' }} onClick={selectItem} />
    <MenuItem label="Switch account" icon="user" onClick={selectItem} />
  </>,
  <>
    <MenuItem onClick={selectItem} label="Copy" icon="clipboard" shortcut="⌘ C" />
    <MenuItem onClick={selectItem} label="Paste" shortcut="⌘ V" />
    <MenuSeparator />
    <MenuItem onClick={selectItem} label="Find and replace" icon="search-tilted" shortcut="⌥ ⌘ F" />
  </>,
  <>
    <MenuItem onClick={selectItem} label="Rename" />
    <MenuItem onClick={selectItem} label="Duplicate" />
    <MenuSeparator />
    <MenuItem onClick={selectItem} label="Archive" />
  </>,
  <>
    <MenuItem onClick={selectItem} label="Quick Look" icon="eye-open" />
    <MenuItem onClick={selectItem} label="Open with" />
    <MenuItem onClick={selectItem} label="Move to" icon="folder-1" />
    <MenuSeparator />
    <MenuItem onClick={selectItem} label="Move to Trash" icon="trash-can" shortcut="⌘ ⌫" />
  </>,
  <>
    <MenuItem onClick={selectItem} label="Invite people" icon="user-add" />
    <MenuItem onClick={selectItem} label="Copy invite link" icon="clipboard" />
    <MenuSeparator />
    <MenuItem onClick={selectItem} label="Who can access" icon="lock" />
  </>,
  <>
    <MenuItem onClick={selectItem} label="Today" />
    <MenuItem onClick={selectItem} label="Tomorrow morning" />
    <MenuItem onClick={selectItem} label="Next Monday" />
    <MenuSeparator />
    <MenuItem onClick={selectItem} label="Pick a date and time…" />
  </>,
  <>
    <MenuItem onClick={selectItem} label="List view" shortcut="⌘ 1" />
    <MenuItem onClick={selectItem} label="Grid view" shortcut="⌘ 2" />
    <MenuSeparator />
    <MenuItem onClick={selectItem} label="Sort by" />
    <MenuItem onClick={selectItem} label="Group by" />
  </>,
  <>
    <MenuItem onClick={selectItem} label="Play next" icon="play" />
    <MenuItem onClick={selectItem} label="Add to queue" />
    <MenuItem onClick={selectItem} label="Add to playlist" icon="playlist" />
  </>,
  <>
    <MenuItem onClick={selectItem} label="Print…" icon="printer" shortcut="⌘ P" />
    <MenuItem onClick={selectItem} label="Export as PDF…" icon="file-text" />
  </>,
]

const toolbarActions = [
  { label: 'When', icon: 'calendar-days', indicator: { kind: 'dot', size: 'xs', label: 'New scheduling options' }, onClick: selectItem },
  { label: 'Move', icon: 'arrow-right', indicator: { kind: 'count', value: 3, label: '3 destinations' }, onClick: selectItem },
  { label: 'Delete', icon: 'trash-rounded', onClick: selectItem },
] as const

function HorizontalExample() {
  return (
    <MenuRoot orientation="horizontal" modal={false}>
      <MenuTrigger render={<Button label="Show toolbar" variant="secondary" />} />
      <MenuPopup horizontal>
        <MenuToolbar
          actions={toolbarActions}
          more={[
            { label: 'Duplicate', onClick: selectItem },
            { label: 'Archive', onClick: selectItem },
          ]}
        />
      </MenuPopup>
    </MenuRoot>
  )
}

function Demo() {
  const [example, setExample] = useState(-1)

  return (
    <MenuRoot modal={false} onOpenChange={open => {
      if (open) setExample(previous => (previous + 1) % examples.length)
    }}>
      <div className="blank-menu-demo">
        <MenuTrigger render={<Button label="Show menu" />} />
        <div className="blank-menu-demo__triggers">
          <MenuTrigger className="blank-menu-demo__trigger">More actions</MenuTrigger>
          <MenuTrigger className="blank-menu-demo__trigger" render={<button type="button" />}>
            <Badge label="Options" />
          </MenuTrigger>
          <ListItem
            primary="Account options"
            action={{ onClick: selectItem }}
            renderAction={button => <MenuTrigger render={button} />}
          />
          <HorizontalExample />
        </div>
      </div>
      <MenuPopup>{examples[Math.max(0, example)]}</MenuPopup>
    </MenuRoot>
  )
}

export const Variants: Story = {
  render: () => <Demo />,
}
