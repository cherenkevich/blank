import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { paletteColors } from '../../tokens/paletteColors'
import { Badge } from './Badge'
import type { BadgeProps } from './Badge'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import catalog from '../Icon/catalog.json'
import photo from '../Avatar/portraits/portrait-01.jpg'
import photoXS from './fixtures/xs-photo.png'

const meta = {
  title: 'Blank/Components/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  args: { label: 'Monthly' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

function DismissibleExample({ size, leadingIcon, compactLabel }: Pick<BadgeProps, 'size'> & {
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

const sizes = ['l', 'm', 's', 'xs'] as const
const tones = ['default', 'light', 'inverted', 'always-inverted'] as const
const groupLayout = { display: 'grid', gap: 'var(--blank-spacing-8)' } as const
const rowLayout = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 'var(--blank-spacing-8)' } as const

function Examples() {
  const [{ groups, coloredRows }] = useState(() => {
    const availableIcons = (Object.keys(catalog) as IconName[]).filter(name => name !== 'cross-medium')
    function pickIcon() {
      return availableIcons.splice(Math.floor(Math.random() * availableIcons.length), 1)[0]
    }
    const groups = tones.map(tone => ({
      tone,
      rows: sizes.map(size => ({
        size,
        contentIconName: tone === 'light' ? undefined : pickIcon(),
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
      {groups.map(({ tone, rows }) => (
        <div key={tone} role="group" aria-label={tone} style={groupLayout}>
          {rows.map(({ size, contentIconName }) => {
            const contentIcon = contentIconName && <Icon name={contentIconName} variant="stroke" />
            const avatar = tone === 'light'
              ? { name: 'Alex Carter', src: size === 'xs' ? photoXS : photo, decorative: true }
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
                    indicator={{ kind: 'text', value: 1 }}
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
    </div>
  )
}

export const Variants: Story = { render: () => <Examples /> }
