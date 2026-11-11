import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'
import type { ButtonSize, ButtonVariant } from './Button'
import add from './fixtures/add.svg'
import addSmall from './fixtures/add-small.svg'
import chevron from './fixtures/chevron.svg'
import chevronSmall from './fixtures/chevron-small.svg'

const meta = {
  title: 'Blank/Components/Button',
  component: Button,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof Button>

const sizes = ['xs', 's', 'm', 'l'] as const
const variants: ButtonVariant[] = ['primary', 'secondary', 'tertiary', 'floating', 'warning', 'danger']
const iconSizes = ['s', 'm', 'l'] as const satisfies readonly ButtonSize[]
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--blank-spacing-8)' } as const

function Icon({ src }: { src: string }) {
  return (
    <span style={{
      inlineSize: '100%',
      blockSize: '100%',
      background: 'currentColor',
      mask: `url("${src}") center no-repeat`,
    }} />
  )
}

function Examples() {
  const [iconPositions] = useState(() => {
    const positions = ['leading', 'trailing', 'none', 'leading', 'trailing', 'none']
    for (let index = positions.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1))
      const position = positions[index]
      positions[index] = positions[swap]
      positions[swap] = position
    }
    return positions
  })

  return (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-24)' }}>
      {variants.map((variant, index) => (
        <section key={variant} aria-label={variant} style={{ display: 'grid', gap: 'var(--blank-spacing-8)' }}>
          <div style={row}>
            {sizes.map(size => (
              <Button
                key={size}
                variant={variant}
                size={size}
                label="Button"
                leadingIcon={iconPositions[index] === 'leading' && <Icon src={size === 'xs' || size === 's' ? addSmall : add} />}
                trailingIcon={iconPositions[index] === 'trailing' && <Icon src={size === 'xs' || size === 's' ? chevronSmall : chevron} />}
              />
            ))}
            <Button variant={variant} label="Disabled" disabled />
            <Button variant={variant} label="Loading" loading />
          </div>
          {variant !== 'warning' && variant !== 'danger' && (
            <div style={row}>
              {iconSizes.map(size => (
                <Button
                  key={size}
                  variant={variant}
                  size={size}
                  icon={<Icon src={size === 's' ? addSmall : add} />}
                  aria-label="Add"
                />
              ))}
              <Button variant={variant} icon={<Icon src={add} />} aria-label="Add" disabled />
              <Button variant={variant} icon={<Icon src={add} />} aria-label="Add" loading />
            </div>
          )}
        </section>
      ))}
    </div>
  )
}

export const Variants: Story = {
  args: { label: 'Button' },
  render: () => <Examples />,
}
