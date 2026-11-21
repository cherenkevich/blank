import { useId, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from '../Avatar/Avatar'
import type { AvatarProps } from '../Avatar/Avatar'
import portrait from '../../storybook/assets/portraits/portrait-01.jpg'
import portrait2 from '../../storybook/assets/portraits/portrait-02.jpg'
import portrait3 from '../../storybook/assets/portraits/portrait-03.jpg'
import { Avatars } from '../Avatars/Avatars'
import { Badge } from '../Badge/Badge'
import { Bookmark } from '../Bookmark/Bookmark'
import { Button } from '../Button/Button'
import { Checkbox } from '../Checkbox/Checkbox'
import { Counter } from '../Counter/Counter'
import { Date } from '../Date/Date'
import { Flag } from '../Flag/Flag'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import { FeaturedIcon } from '../FeaturedIcon/FeaturedIcon'
import { Image } from '../Image/Image'
import stillLife from '../../storybook/assets/images/poster.png'
import { Payment, paymentNames } from '../Payment/Payment'
import { SectionHeader } from '../SectionHeader/SectionHeader'
import { Radio } from '../Radio/Radio'
import { Select } from '../Select/Select'
import { Spinner } from '../Spinner/Spinner'
import { Toggle } from '../Toggle/Toggle'
import { ListItem } from './ListItem'
import type { ListItemProps } from './ListItem'

const meta = {
  title: 'Blank/Components/List Item',
  id: 'blank-components-list-item',
  component: ListItem,
  parameters: { layout: 'fullscreen', componentDemoPadding: 'none', controls: { disable: true } },
} satisfies Meta<typeof ListItem>

export default meta
type Story = StoryObj<typeof ListItem>

const exampleCount = 200
const avatarActivity = [
  { name: 'Alex Carter', src: portrait, status: { kind: 'icon', icon: 'user', color: 'purple', label: 'New follower' } },
  { name: 'Ari Patel', src: portrait2, status: { kind: 'icon', icon: 'arrow-share-left', color: 'cyan', label: 'Replied to your comment' } },
  { name: 'Mia Chen', src: portrait3, status: { kind: 'icon', icon: 'heart', color: 'pink', label: 'Liked your post' } },
] satisfies AvatarProps[]
const leads = ['none', 'icon', 'avatar', 'checkbox', 'radio', 'spinner', 'image', 'date'] as const
const trails = ['none', 'icon', 'avatar', 'checkbox', 'radio', 'toggle', 'button', 'buttons', 'icon-button', 'ghost-button', 'spinner', 'badge'] as const
const dates = [
  { month: 'Nov', day: 26 },
  { month: 'Nov', day: 27 },
  { month: 'Nov', day: 28 },
  { month: 'Nov', day: 29 },
  { month: 'Nov', day: 30 },
  { month: 'Dec', day: 1 },
  { month: 'Dec', day: 2 },
] as const
const indicators = [
  { kind: 'dot', size: 'xs', label: 'New' },
  { kind: 'count', value: 3, label: '3 unread' },
] satisfies NonNullable<ListItemProps['indicator']>[]

const newIndicator = { kind: 'compact-label', value: 'New' } satisfies NonNullable<ListItemProps['indicator']>
const verificationBadge = (
  <span style={{ display: 'inline-flex', color: 'var(--blank-color-content-positive-primary)' }}>
    <Icon name="subscription-tick-1" variant="fill" />
  </span>
)

const icons = [
  'bell', 'bookmark', 'calendar-days', 'checkmark-2-small', 'circle-info', 'clock',
  'cloud-check', 'cloud-download', 'cloud-simple', 'cloud-sync', 'cloud-upload', 'file-text', 'file-lock', 'files',
  'folder-1', 'folder-2', 'folder-bookmarks', 'folder-download',
] satisfies IconName[]
const titles = [
  'Account', 'Activity', 'Appearance', 'Archive', 'Attachments', 'Backup', 'Calendar', 'Contacts',
  'Delivery', 'Devices', 'Documents', 'Downloads', 'Favorites', 'Files', 'Folders', 'History',
  'Invitations', 'Language', 'Library', 'Messages', 'Notifications', 'Offline access', 'Permissions',
  'Preferences', 'Privacy', 'Profile', 'Reminders', 'Security', 'Sharing', 'Storage',
]

function isControl(kind: string) {
  return kind === 'checkbox' || kind === 'radio' || kind === 'toggle'
}

function hasTrailAction(trail: string) {
  return isControl(trail) || trail === 'icon' || trail === 'button' || trail === 'buttons' || trail === 'icon-button' || trail === 'ghost-button'
}

function sample<T>(options: readonly T[]): T {
  return options[Math.floor(Math.random() * options.length)]
}

function shuffle<T>(items: readonly T[]): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1))
    const item = shuffled[index]
    shuffled[index] = shuffled[swap]
    shuffled[swap] = item
  }
  return shuffled
}

function makeExamples() {
  const combinations = leads.flatMap(lead =>
    trails
      .filter(trail => !(isControl(lead) && hasTrailAction(trail)) && !(lead === 'spinner' && trail === 'spinner'))
      .map(trail => ({ lead, trail })),
  )
  const shuffledTitles = shuffle(titles)
  const rowIndexes = Array.from({ length: exampleCount }, (_, index) => index)
  const indicatorRows = shuffle(rowIndexes).slice(0, Math.round(exampleCount / 15))
  const rowsWithIndicator = new Set(indicatorRows)
  const rowsWithVerificationBadge = new Set(indicatorRows.slice(0, Math.floor(indicatorRows.length / 2)))
  const shuffledIcons = shuffle(icons)
  let iconIndex = 0
  const shuffledCombinations = Array.from(
    { length: Math.ceil(exampleCount / combinations.length) },
    () => shuffle(combinations),
  ).flat()

  return shuffledCombinations.slice(0, exampleCount).map(({ lead, trail }, index) => ({
    id: index,
    lead,
    trail,
    primary: shuffledTitles[index % shuffledTitles.length],
    secondary: sample([undefined, 'Available on this device', 'Managed in settings']),
    secondaryFirst: Math.random() < 0.3,
    indicator: rowsWithIndicator.has(index) ? sample(indicators) : undefined,
    hasVerificationBadge: rowsWithVerificationBadge.has(index),
    imageSize: sample(['s', 'm', 'l', 'xl'] as const),
    leadIcon: lead === 'icon' ? shuffledIcons[iconIndex++ % shuffledIcons.length] : undefined,
    opensDetails: !isControl(lead) && !hasTrailAction(trail) && Math.random() < 0.65,
  }))
}

type Example = ReturnType<typeof makeExamples>[number]

function leadSize({ lead, imageSize }: Example) {
  switch (lead) {
    case 'none': return 'none'
    case 'avatar':
    case 'date': return 'm'
    case 'image': return imageSize
    default: return 's'
  }
}

function ExampleRow({ example, radioGroup, separator }: { example: Example; radioGroup: string; separator: boolean }) {
  const id = useId()
  const [status, setStatus] = useState<string>()
  const { primary, leadIcon, opensDetails, indicator, secondaryFirst } = example
  const control = { id, 'aria-label': primary }
  const radio = { ...control, name: radioGroup, value: id }
  const spinner = <Spinner size="m" label="Syncing" />
  const lead = {
    none: undefined,
    icon: leadIcon && <Icon name={leadIcon} variant="stroke" />,
    avatar: <Avatar name={primary} size="xl" tone="auto" decorative />,
    checkbox: <Checkbox {...control} />,
    radio: <Radio {...radio} />,
    spinner,
    date: <Date {...dates[example.id % dates.length]} />,
    image: <Image src={example.imageSize === 'l' || example.imageSize === 'xl' ? stillLife : portrait} alt="" size={example.imageSize} />,
  }[example.lead]
  const trail = {
    none: undefined,
    icon: (
      <Icon
        name="circle-info"
        variant="stroke"
        aria-label={`About ${primary}`}
        aria-expanded={Boolean(status)}
        onClick={() => setStatus(current => current ? undefined : 'Open Settings to manage this option.')}
      />
    ),
    avatar: <Avatar name="Ari Patel" size="xl" />,
    checkbox: <Checkbox {...control} />,
    radio: <Radio {...radio} />,
    toggle: <Toggle {...control} size="m" />,
    button: <Button label="Save" size="xs" variant="secondary" onClick={() => setStatus('Saved')} />,
    buttons: <>
      <Button label="Decline" size="xs" variant="secondary" onClick={() => setStatus('Declined')} />
      <Button label="Accept" size="xs" onClick={() => setStatus('Accepted')} />
    </>,
    'icon-button': <Button icon={<Icon name="cross-medium" variant="stroke" />} aria-label={`Dismiss ${primary}`} size="xs" variant="secondary" onClick={() => setStatus('Dismissed')} />,
    'ghost-button': <GhostButton label="Details" size="m" hasChevron={false} aria-label={`Details for ${primary}`} onClick={() => setStatus(current => current ? undefined : 'Details opened')} />,
    spinner,
    badge: example.id % 2 === 0
      ? <Badge size="s" label="Review needed" tone="colored" color="red" />
      : <Badge size="s" label="Verified" />,
  }[example.trail]
  const action = isControl(example.lead) || isControl(example.trail)
    ? { controlId: id }
    : opensDetails ? { onClick: () => setStatus(current => current === 'Opened' ? undefined : 'Opened') } : undefined

  return (
    <ListItem
      primary={primary}
      primaryIcon={example.hasVerificationBadge ? verificationBadge : undefined}
      secondary={status ?? example.secondary}
      secondaryFirst={secondaryFirst}
      indicator={indicator}
      lead={lead}
      trail={trail}
      separator={separator}
      action={action}
    />
  )
}

function Examples() {
  const radioGroup = useId()
  const [examples] = useState(makeExamples)
  const [counterVariant] = useState(() => sample(['filled', 'text'] as const))
  const [showAccount, setShowAccount] = useState(false)
  const [showActivity, setShowActivity] = useState(false)
  const [showBackupHelp, setShowBackupHelp] = useState(false)
  const [showSlotActivity, setShowSlotActivity] = useState(false)
  const [showDownloadedReport, setShowDownloadedReport] = useState(true)

  const leadSizes = ['none', 's', 'm', 'l', 'xl'] as const
  const groups = leadSizes.map(size => examples.filter(example => leadSize(example) === size))
  const [withoutLead, smallLead, mediumLead, largeLead, extraLargeLead] = groups.map(group =>
    group.map(example => <ExampleRow key={example.id} example={example} radioGroup={radioGroup} separator={example !== group.at(-1)} />),
  )

  return (
    <div>
      <SectionHeader>Featured examples</SectionHeader>
      {showDownloadedReport && (
        <ListItem
          primary="Downloaded report"
          secondary="Available offline"
          lead={
            <Icon
              name="minus-small"
              variant="stroke"
              tone="danger"
              aria-label="Remove downloaded report"
              onClick={() => setShowDownloadedReport(false)}
            />
          }
          separator
        />
      )}
      <ListItem
        primary="Release notes"
        secondary="What’s new in version 2.4"
        lead={<FeaturedIcon name="file-text" color="blue" />}
        topSlot={<Badge kind="compact-label" size="m" tone="attention" value="New" />}
        separator
      />
      <ListItem
        primary="Reading list"
        secondary="Shared by Alex Carter"
        lead={<Avatar name="Alex Carter" size="xl" src={portrait} decorative />}
        bottomSlot={<Badge kind="compact-label" size="m" tone="neutral-primary" value="New" />}
        separator
      />
      <ListItem
        primary="Activity log"
        secondary={showSlotActivity ? 'Synced just now' : 'Recent changes to your account'}
        lead={<FeaturedIcon name="clock" />}
        bottomSlot={
          <GhostButton
            label={showSlotActivity ? 'Hide activity' : 'Show activity'}
            size="m"
            hasChevron={false}
            leadingIcon={<Icon name="clock" variant="stroke" />}
            aria-expanded={showSlotActivity}
            onClick={() => setShowSlotActivity(value => !value)}
          />
        }
        separator
      />
      <ListItem
        primary="Weekly digest"
        secondary="A summary of your recent activity"
        lead={<FeaturedIcon name="calendar-days" color="blue" />}
        topSlot={<span className="blank-list-item__secondary">Every Monday</span>}
        separator
      />
      <ListItem
        primary="Access your saved documents even without an internet connection"
        secondary="Available on this device"
        lead={<FeaturedIcon name="cloud-download" color="blue" />}
        topSlot="Availability"
        separator
      />
      <ListItem
        primary="Cloud backup"
        secondary="Backups run automatically"
        lead={<FeaturedIcon name="cloud-check" color="blue" />}
        bottomSlot="Synced just now"
        bottomSlotIcon={<Icon name="clock" variant="stroke" />}
        separator
      />
      <ListItem
        primary="Shared folder"
        secondary="Updated just now"
        secondaryIcon={<Icon name="clock" variant="stroke" />}
        lead={<FeaturedIcon name="folder-1" color="blue" />}
        separator
      />
      <ListItem
        primary="Account"
        primaryIcon={verificationBadge}
        secondary={showAccount ? 'Personal account' : undefined}
        trail={<Badge size="s" label="Verified" />}
        action={{ onClick: () => setShowAccount(value => !value) }}
        separator
      />
      <ListItem
        primary="Recent activity"
        primaryIcon={verificationBadge}
        indicator={newIndicator}
        secondary={showActivity ? 'Synced just now' : undefined}
        trail={<GhostButton label="Details" size="m" hasChevron={false} leadingIcon={<Icon name="clock" variant="stroke" />} aria-expanded={showActivity} onClick={() => setShowActivity(value => !value)} />}
        separator
      />
      <ListItem
        primary="Automatic backup"
        secondary={showBackupHelp ? 'Backups run daily over Wi-Fi' : undefined}
        trail={
          <Icon
            name="circle-info"
            variant="stroke"
            aria-label="About automatic backup"
            aria-expanded={showBackupHelp}
            onClick={() => setShowBackupHelp(value => !value)}
          />
        }
        separator
      />
      <ListItem
        primary="Currency"
        trail={
          <Select aria-label="Currency" defaultValue="EUR">
            <option value="EUR">EUR</option>
            <option value="CZK">CZK</option>
            <option value="USD">USD</option>
          </Select>
        }
        separator
      />
      <ListItem
        primary="Project members"
        trail={
          <Avatars size="l" label="Project members" people={[
            { id: 'alex', name: 'Alex Carter', src: portrait },
            { id: 'ari', name: 'Ari Patel', src: portrait2 },
            { id: 'mia', name: 'Mia Chen' },
            { id: 'nora', name: 'Nora Kim' },
            { id: 'sam', name: 'Sam Rivera' },
          ]} />
        }
        separator
      />
      <ListItem primary="Monthly subscription" end={{ primary: '$12.00' }} separator />
      <ListItem primary="Travel guide" trail={<Bookmark aria-label="Bookmark travel guide" defaultChecked />} separator />
      <ListItem primary="Home" secondary="Saved address" lead={<FeaturedIcon name="home" color="blue" />} separator />
      <ListItem primary="Nearby places" lead={<FeaturedIcon name="map-pin" />} separator />
      <ListItem primary="Work" secondary="Saved address" lead={<FeaturedIcon name="suitcase-work" size={56} color="black" />} separator />
      {[
        { name: 'Alex Carter', username: '@alexcarter', src: portrait },
        { name: 'Ari Patel', username: '@aripatel', src: portrait2 },
        { name: 'Mia Chen', username: '@miachen', src: portrait3 },
      ].map(({ name, username, src }, index) => (
        <ListItem
          key={name}
          primary={name}
          secondary={username}
          lead={<Counter value={index + 1} variant={counterVariant} />}
          secondLead={<Avatar name={name} size="xl" src={src} decorative />}
          separator={index < 2}
        />
      ))}
      <SectionHeader>Payment methods</SectionHeader>
      {([
        ['ApplePay', 'lead'],
        ['GooglePay', 'lead'],
        ['Visa', 'trail'],
        ['MasterCard', 'trail'],
      ] as const).map(([method, slot], index, methods) => (
        <ListItem
          key={method}
          primary={paymentNames[method]}
          {...{ [slot]: <Payment method={method} alt="" /> }}
          separator={index < methods.length - 1}
        />
      ))}
      <SectionHeader>Without leading content</SectionHeader>
      {withoutLead}
      <SectionHeader>Small leading content</SectionHeader>
      <ListItem primary="Reading list" indicator={newIndicator} lead={<Bookmark aria-label="Bookmark reading list" />} separator />
      {smallLead}
      <SectionHeader>Medium leading content</SectionHeader>
      {avatarActivity.map(({ name, src, status }) => (
        <ListItem
          key={name}
          primary={name}
          lead={<Avatar name={name} src={src} decorative status={status} />}
          separator
        />
      ))}
      <ListItem primary="Czechia" primaryIcon={verificationBadge} secondary="Shipping destination" lead={<Flag code="cz" size={40} />} separator />
      <ListItem primary="Square thumbnail" secondary="1:1 · 40 × 40 px" lead={<Image src={stillLife} alt="" size="m" />} separator />
      <ListItem primary="Portrait thumbnail" secondary="3:4 · 40 × 53⅓ px" lead={<Image src={stillLife} alt="" size="m" ratio={3 / 4} />} separator />
      <ListItem primary="Portrait thumbnail" secondary="2:3 · 40 × 60 px" lead={<Image src={stillLife} alt="" size="m" ratio={2 / 3} />} separator />
      {mediumLead}
      <SectionHeader>Large leading content</SectionHeader>
      <ListItem primary="Square thumbnail" secondary="1:1 · 56 × 56 px" lead={<Image src={stillLife} alt="" size="l" />} separator={largeLead.length > 0} />
      {largeLead}
      <SectionHeader>Extra-large leading content</SectionHeader>
      <ListItem primary="Square thumbnail" secondary="1:1 · 72 × 72 px" lead={<Image src={stillLife} alt="" size="xl" />} separator />
      <ListItem primary="Portrait thumbnail" secondary="3:4 · 72 × 96 px" lead={<Image src={stillLife} alt="" size="xl" ratio={3 / 4} />} separator />
      <ListItem primary="Portrait thumbnail" secondary="2:3 · 72 × 108 px" lead={<Image src={stillLife} alt="" size="xl" ratio={2 / 3} />} separator={extraLargeLead.length > 0} />
      {extraLargeLead}
    </div>
  )
}

export const ExamplesAndStates: Story = {
  name: 'List Item',
  args: { primary: 'Primary text' },
  render: () => <Examples />,
}
