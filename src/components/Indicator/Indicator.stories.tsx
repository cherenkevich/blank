import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Indicator } from './Indicator'

const meta = {
  title: 'Blank/Components/Indicator',
  component: Indicator,
  parameters: { layout: 'centered' },
  args: { value: 1 },
} satisfies Meta<typeof Indicator>

export default meta
type Story = StoryObj<typeof meta>

const tones = ['attention', 'action-primary', 'neutral-primary'] as const
const sizes = ['m', 's', 'xs-large', 'xs'] as const

function randomCounts() {
  const singles = Array.from({ length: 9 }, (_, index) => index + 1)
  const doubles = Array.from({ length: 90 }, (_, index) => index + 10)

  const draw = (pool: number[]) => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]

  return [false, true].map(hasBorder => {
    const columns = sizes.map(size => {
      const extra = hasBorder && size === 's'
        ? 100 + Math.floor(Math.random() * 900)
        : draw(singles.length > sizes.length * 2 && Math.random() < 0.5 ? singles : doubles)
      return [draw(singles), draw(doubles), extra]
    })

    return tones.map(() => columns.map(draw))
  })
}

function IndicatorMatrices() {
  const [counts] = useState(randomCounts)

  return (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-16)' }}>
      {[false, true].map((hasBorder, matrix) => (
        <div
          key={String(hasBorder)}
          role="group"
          aria-label={hasBorder ? 'Indicators with border' : 'Indicators without border'}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            placeItems: 'center',
            gap: 'var(--blank-spacing-12) var(--blank-spacing-8)',
            padding: 'var(--blank-spacing-12)',
            borderRadius: 'var(--blank-radius-s)',
          }}
        >
          {tones.flatMap((tone, index) =>
            (['digit', 'dot'] as const).flatMap(kind => sizes.map((size, column) => {
              const value = kind === 'digit' ? counts[matrix][index][column] : kind
              return (
                <Indicator
                  key={`${tone}-${value}-${size}`}
                  tone={tone}
                  size={size}
                  value={value}
                  hasBorder={hasBorder}
                  label={`${tone}, ${size.toUpperCase()}, ${value}`}
                />
              )
            })),
          )}
        </div>
      ))}
    </div>
  )
}

export const Variants: Story = { render: () => <IndicatorMatrices /> }
