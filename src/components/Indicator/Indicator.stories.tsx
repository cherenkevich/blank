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

export const Default: Story = {}

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-24)' }}>
      {(['light', 'dark'] as const).map(theme => (
        <div key={theme} data-theme={theme} style={{
          background: 'var(--blank-color-layer-page)',
          color: 'var(--blank-color-content-primary)',
          padding: 'var(--blank-spacing-16)',
        }}>
          <table style={{ borderSpacing: 'var(--blank-spacing-12)' }}>
            <caption>{theme === 'light' ? 'Light' : 'Dark'}</caption>
            <thead><tr><th scope="col">Tone</th><th scope="col">Digit M</th><th scope="col">Digit S</th><th scope="col">Dot M</th><th scope="col">Dot S</th><th scope="col">Hidden M</th><th scope="col">Hidden S</th></tr></thead>
            <tbody>
              {(['attention', 'action-primary', 'neutral-primary'] as const).map(tone => (
                <tr key={tone}>
                  <th scope="row">{tone.replaceAll('-', ' ')}</th>
                  {([12, 'dot', 'hidden'] as const).flatMap(value => (['m', 's'] as const).map(size => (
                    <td key={value + size}><Indicator value={value} size={size} tone={tone} /></td>
                  )))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  ),
}

export const WithBorder: Story = {
  args: { value: 12, hasBorder: true, label: '12 unread messages' },
  decorators: [Story => (
    <div style={{ padding: 'var(--blank-spacing-8)', borderRadius: 'var(--blank-radius-s)', background: 'var(--blank-color-bg-neutral-primary)' }}>
      <Story />
    </div>
  )],
}
