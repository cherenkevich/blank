import { Fragment, useState } from 'react'
import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { paletteColors } from '../paletteColors'
import { Badge } from './Badge'
import type { BadgeLabelProps } from './Badge'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import catalog from '../Icon/catalog.json'
import photo from '../../storybook/assets/portraits/portrait-01.jpg'

const meta = {
  title: 'Blank/Components/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  args: { label: 'Monthly' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

function DismissibleExample({ size, leadingIcon, compactLabel }: Pick<BadgeLabelProps, 'size'> & {
  leadingIcon: ReactNode
  compactLabel?: string
}) {
  const [visible, setVisible] = useState(true)
  const tone = 'inverted'
  const dismiss = { label: 'Remove monthly subscription', onDismiss: () => setVisible(false) }

  if (!visible) {
    return compactLabel ? (
      <Badge size={size} tone={tone} icon={<Icon name="circle-plus" variant="stroke" />}
        accessibleLabel="Restore compact subscription badge" onClick={() => setVisible(true)} />
    ) : (
      <Badge label="Restore subscription badge" size={size} tone={tone} onClick={() => setVisible(true)} />
    )
  }

  return compactLabel ? (
    <Badge size={size} tone={tone} icon={leadingIcon} accessibleLabel={compactLabel} dismiss={dismiss} />
  ) : (
    <Badge size={size} tone={tone} label="Monthly subscription" leadingIcon={leadingIcon} dismiss={dismiss} />
  )
}

const sizes = ['xl', 'l', 'm', 's', 'xs'] as const
const tones = ['default', 'filled', 'inverted', 'always-inverted'] as const
const groupLayout = { display: 'grid', gap: 'var(--blank-spacing-8)' } as const
const rowLayout = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--blank-spacing-8)' } as const

const markerTones = ['attention', 'action-primary', 'neutral-primary', 'positive'] as const
const dotSizes = ['m', 's', 'xs-large', 'xs'] as const
const markerGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  alignItems: 'center',
  justifyItems: 'start',
  gap: 'var(--blank-spacing-12) var(--blank-spacing-8)',
  paddingBlock: 'var(--blank-spacing-12)',
} as const

function MarkerExamples() {
  return (
    <>
      <div style={rowLayout}>
        {(['s', 'm'] as const).map(size => (
          <Fragment key={size}>
            <Badge kind="count" value={1} size={size} />
            <Badge kind="count" value="3" size={size} />
            <Badge kind="count" value={99} size={size} />
            <Badge kind="count" value="99+" size={size} />
          </Fragment>
        ))}
      </div>
      {[false, true].map(hasBorder => (
        <div
          key={String(hasBorder)}
          role="group"
          aria-label={hasBorder ? 'Badge markers with a ring' : 'Badge markers without a ring'}
          style={markerGrid}
        >
          {markerTones.map(tone => (
            <div key={tone} style={{ display: 'contents' }}>
              <Badge kind="count" value={3} size="m" tone={tone} hasBorder={hasBorder} />
              <Badge kind="count" value="99+" size="s" tone={tone} hasBorder={hasBorder} />
              <Badge kind="compact-label" value="New" size="m" tone={tone} hasBorder={hasBorder} />
              <Badge kind="compact-label" value="New" size="s" tone={tone} hasBorder={hasBorder} />
              {dotSizes.map(size => (
                <Badge key={size} kind="dot" size={size} tone={tone} hasBorder={hasBorder} label="New activity" />
              ))}
            </div>
          ))}
        </div>
      ))}
      <div style={rowLayout}>
        <Badge label="Inbox" marker={{ kind: 'count', value: 3, label: '3 unread' }} />
        <Badge label="Activity" marker={{ kind: 'dot', size: 'xs', label: 'New activity' }} />
      </div>
    </>
  )
}

function Examples() {
  const [{ groups, coloredRows }] = useState(() => {
    const availableIcons = (Object.keys(catalog) as IconName[]).filter(name => name !== 'circle-x')
    function pickIcon() {
      return availableIcons.splice(Math.floor(Math.random() * availableIcons.length), 1)[0]
    }
    const groups = tones.map(tone => ({
      tone,
      rows: sizes.map(size => ({
        size,
        contentIconName: tone === 'filled' ? undefined : pickIcon(),
      })),
    }))
    const colors = [...paletteColors]
    const coloredRows = sizes.map(size => ({
      size,
      color: colors.splice(Math.floor(Math.random() * colors.length), 1)[0],
      iconName: pickIcon(),
    }))
    return { groups, coloredRows }
  })

  return (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-16)' }}>
      <MarkerExamples />
      {groups.map(({ tone, rows }) => (
        <div key={tone} role="group" aria-label={tone} style={groupLayout}>
          {rows.map(({ size, contentIconName }) => {
            const contentIcon = contentIconName && <Icon name={contentIconName} variant="stroke" />
            const avatar = tone === 'filled'
              ? { name: 'Alex Carter', src: photo, decorative: true }
              : undefined
            return (
              <div key={size} style={rowLayout}>
                {tone === 'default' ? (
                  <Badge
                    label="Monthly subscription"
                    size={size}
                    trailingIcon={contentIcon}
                  />
                ) : tone === 'inverted' ? (
                  <DismissibleExample size={size} leadingIcon={contentIcon} />
                ) : (
                  <Badge
                    label="Monthly subscription"
                    size={size}
                    tone={tone}
                    avatar={avatar}
                    leadingIcon={contentIcon}
                    marker={{ kind: 'count', value: 1 }}
                  />
                )}
                {avatar && <Badge size={size} tone={tone} avatar={avatar} accessibleLabel={avatar.name} />}
                {tone !== 'default' && contentIconName && (
                  tone === 'inverted' ? (
                    <DismissibleExample size={size} leadingIcon={contentIcon}
                      compactLabel={catalog[contentIconName].sourceName} />
                  ) : (
                    <Badge size={size} tone={tone} icon={contentIcon} accessibleLabel={catalog[contentIconName].sourceName} />
                  )
                )}
              </div>
            )
          })}
        </div>
      ))}
      <div role="group" aria-label="colored" style={groupLayout}>
        {coloredRows.map(({ size, color, iconName }) => {
          const icon = <Icon name={iconName} variant="stroke" />
          return (
            <div key={size} style={rowLayout}>
              <Badge size={size} tone="colored" color={color} label="Monthly subscription" leadingIcon={icon} />
              <Badge size={size} tone="colored" color={color} icon={icon} accessibleLabel={catalog[iconName].sourceName} />
            </div>
          )
        })}
      </div>
      <div role="group" aria-label="XXS icon badges" style={rowLayout}>
        <Badge size="xxs" icon={<Icon name="user" variant="fill" />} accessibleLabel="New follower" />
        <Badge size="xxs" tone="colored" color="red" icon={<Icon name="heart" variant="fill" />} accessibleLabel="Liked" />
      </div>
    </div>
  )
}

export const Variants: Story = { name: 'Badge', render: () => <Examples /> }
