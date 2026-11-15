import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Indicator } from './Indicator'
import './Indicator.stories.css'

const meta = {
  title: 'Blank/Components/Indicator',
  component: Indicator,
  parameters: { layout: 'centered' },
  args: { kind: 'text', value: 1 },
} satisfies Meta<typeof Indicator>

export default meta
type Story = StoryObj<typeof meta>

const tones = ['attention', 'action-primary', 'neutral-primary'] as const
const sizes = ['m', 's', 'xs-large', 'xs'] as const

function randomCounts() {
  const singles = Array.from({ length: 9 }, (_, index) => index + 1)
  const doubles = Array.from({ length: 90 }, (_, index) => index + 10)

  const draw = <T,>(pool: T[]) => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]

  return [false, true].map(hasBorder => {
    const columns = sizes.map(size => {
      if (hasBorder && size === 's') return [draw(singles), draw(doubles), '99+']
      if (size === 'm' && (hasBorder || Math.random() < 0.5)) return [draw(singles), draw(doubles), 'New']
      const extra = draw(singles.length > sizes.length * 2 && Math.random() < 0.5 ? singles : doubles)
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
          className="blank-indicator-story__group"
          role="group"
          aria-label={hasBorder ? 'Indicators with border' : 'Indicators without border'}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            placeItems: 'center',
            gap: 'var(--blank-spacing-12) var(--blank-spacing-8)',
            padding: 'var(--blank-spacing-12)',
          }}
        >
          {tones.flatMap((tone, index) =>
            (['text', 'dot'] as const).flatMap(kind => sizes.map((size, column) => {
              const content = kind === 'text'
                ? { kind, value: counts[matrix][index][column] }
                : { kind: size === 'xs' || size === 'xs-large' ? 'hidden' as const : kind }
              return (
                <Indicator
                  key={`${tone}-${kind}-${size}`}
                  tone={tone}
                  size={size}
                  {...content}
                  hasBorder={hasBorder}
                  label={`${tone}, ${size.toUpperCase()}, ${content.value ?? kind}`}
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
