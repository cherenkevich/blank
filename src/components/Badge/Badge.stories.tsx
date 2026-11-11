import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'
import { Avatar } from '../Avatar/Avatar'
import photo from '../Avatar/portraits/portrait-01.jpg'
import photoXS from './fixtures/xs-photo.png'
import add from './fixtures/add.svg'
import addXS from './fixtures/add-xs.svg'

const meta = {
  title: 'Blank/Components/Badge',
  component: Badge,
  parameters: { layout: 'padded' },
  args: { label: 'Monthly' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

function ExampleIcon({ src, size = 16 }: { src: string; size?: 12 | 16 }) {
  return <span style={{
    width: size,
    height: size,
    background: 'currentColor',
    mask: `url("${src}") center no-repeat`,
  }} />
}

function ClickableExample() {
  const [activations, setActivations] = useState(0)
  const activate = () => setActivations(count => count + 1)

  return (
    <div style={stack}>
      <Badge label="Monthly subscription" onClick={activate} />
      <Badge icon={<ExampleIcon src={add} />} accessibleLabel="Add" onClick={activate} />
      <output>Activations: {activations}</output>
    </div>
  )
}

const contentOptions = [
  { title: 'Label only', avatar: false, indicator: false },
  { title: 'Label with avatar', avatar: true, indicator: false },
  { title: 'Label with indicator', avatar: false, indicator: true },
  { title: 'Label with avatar and indicator', avatar: true, indicator: true },
]

const sizes = ['l', 'm', 's', 'xs'] as const
const tones = ['default', 'light', 'inverted', 'always-inverted'] as const
const stack = { display: 'grid', justifyItems: 'start', gap: 'var(--blank-spacing-8)' } as const

export const Variants: Story = {
  render: () => (
    <div style={{ fontFamily: 'var(--blank-font-family-body), system-ui, sans-serif' }}>
      <h1>Badge variants</h1>
      <section>
        <h2>Palettes and icon-only layout</h2>
        {tones.map(tone => (
          <div key={tone}>
            <h3>{tone}</h3>
            <div style={stack}>
              {sizes.map(size => (
                <div key={size} style={stack}>
                  <Badge
                    label="Monthly subscription"
                    size={size}
                    tone={tone}
                    avatar={{ name: 'Alex Carter', src: size === 'xs' ? photoXS : photo, decorative: true }}
                    indicator={{ kind: 'text', value: 1 }}
                  />
                  <Badge
                    size={size}
                    tone={tone}
                    icon={<ExampleIcon src={size === 'xs' ? addXS : add} size={size === 'xs' ? 12 : 16} />}
                    accessibleLabel="Add"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2>Optional content</h2>
        {sizes.map(size => (
          <div key={size}>
            <h3>{size.toUpperCase()}</h3>
            <div style={stack}>
              {contentOptions.map(option => (
                <div key={option.title} style={{ display: 'grid', gap: 'var(--blank-spacing-4)', justifyItems: 'start' }}>
                  <Badge
                    label="Monthly subscription"
                    size={size}
                    avatar={option.avatar ? { name: 'Alex Carter', src: size === 'xs' ? photoXS : photo, decorative: true } : undefined}
                    indicator={option.indicator ? { kind: 'text', value: 1 } : undefined}
                  />
                </div>
              ))}
              <div style={{ display: 'grid', gap: 'var(--blank-spacing-4)', justifyItems: 'start' }}>
                <Badge
                  size={size}
                  icon={<Avatar name="Alex Carter" src={photo} size={size === 'l' ? 'm' : 's'} decorative />}
                  accessibleLabel="Alex Carter"
                />
              </div>
              <div style={{ display: 'grid', gap: 'var(--blank-spacing-4)', justifyItems: 'start' }}>
                <Badge
                  size={size}
                  icon={<ExampleIcon src={size === 'xs' ? addXS : add} size={size === 'xs' ? 12 : 16} />}
                  accessibleLabel="Add"
                />
              </div>
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2>Clickable</h2>
        <ClickableExample />
      </section>
    </div>
  ),
}
