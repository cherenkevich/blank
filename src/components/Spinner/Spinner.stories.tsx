import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner } from './Spinner'

const meta = {
  title: 'Blank/Components/Spinner',
  component: Spinner,
  parameters: { layout: 'centered' },
  args: { size: 'm', tone: 'default', label: 'Loading' },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SizesAndTones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-16)' }}>
      {(['light', 'dark'] as const).map(theme => (
        <div key={theme} data-theme={theme} style={{
          padding: 'var(--blank-spacing-16)',
          background: 'var(--blank-color-layer-page)',
          color: 'var(--blank-color-content-primary)',
        }}>
          <table>
            <caption>{theme === 'light' ? 'Light' : 'Dark'}</caption>
            <thead><tr><th scope="col">Size</th><th scope="col">Default</th><th scope="col">Neutral</th></tr></thead>
            <tbody>
              {(['xs', 's', 'm', 'l'] as const).map(size => (
                <tr key={size}>
                  <th scope="row">{size.toUpperCase()}</th>
                  <td><Spinner size={size} decorative /></td>
                  <td><Spinner size={size} tone="neutral" decorative /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  ),
}
