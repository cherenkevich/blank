import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import catalog from '../Icon/catalog.json'
import { Button } from './Button'
import type { ButtonVariant } from './Button'

const meta = {
  title: 'Blank/Components/Button',
  component: Button,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof Button>

const sizes = ['l', 'm', 's', 'xs'] as const
const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'tertiary', 'floating', 'warning', 'danger']
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--blank-spacing-8)' } as const

function Examples() {
  const [examples] = useState(() => {
    const positions = variants.map((_, index) => index % 2 ? 'trailing' : 'leading')
    for (let index = positions.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1))
      const position = positions[index]
      positions[index] = positions[swap]
      positions[swap] = position
    }
    const availableIcons = Object.keys(catalog) as IconName[]
    return variants.map((variant, index) => {
      const [name] = availableIcons.splice(Math.floor(Math.random() * availableIcons.length), 1)
      return { variant, name, position: positions[index] }
    })
  })

  return (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-24)' }}>
      <section aria-label="Buttons with indicators" style={{ display: 'grid', gap: 'var(--blank-spacing-12)' }}>
        <div style={row}>
          {sizes.map(size => (
            <Button key={size} size={size} fullWidth={size === 'l'} label="Updates" indicator={{ kind: 'dot', label: 'New updates' }} />
          ))}
        </div>
        <div style={row}>
          {sizes.map(size => (
            <Button
              key={size}
              size={size}
              variant="secondary"
              icon={<Icon name="bell" variant="stroke" />}
              aria-label="Notifications"
              indicator={{ kind: 'count', value: 3, label: '3 unread' }}
            />
          ))}
        </div>
      </section>
      {examples.map(({ variant, name, position }) => {
        const icon = <Icon name={name} variant="stroke" />
        const label = catalog[name].sourceName

        return (
          <section key={variant} aria-label={variant} style={{ display: 'grid', gap: 'var(--blank-spacing-8)' }}>
            <div style={row}>
              {sizes.map(size => (
                <Button
                  key={size}
                  variant={variant}
                  size={size}
                  fullWidth={size === 'l'}
                  label="Button"
                  leadingIcon={position === 'leading' && icon}
                  trailingIcon={position === 'trailing' && icon}
                />
              ))}
              <Button variant={variant} label="Disabled" disabled />
              <Button variant={variant} label="Loading" loading />
            </div>
            <div style={row}>
              {sizes.map(size => (
                <Button
                  key={size}
                  variant={variant}
                  size={size}
                  icon={icon}
                  aria-label={label}
                />
              ))}
              <Button variant={variant} icon={icon} aria-label={label} disabled />
              <Button variant={variant} icon={icon} aria-label={label} loading />
            </div>
          </section>
        )
      })}
    </div>
  )
}

export const Variants: Story = {
  name: 'Button',
  args: { label: 'Button' },
  render: () => <Examples />,
}
