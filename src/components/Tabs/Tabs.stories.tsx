import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tabs } from './Tabs'

const meta = {
  title: 'Blank/Components/Tabs',
  component: Tabs,
  parameters: { layout: 'centered', componentDemoPadding: 'none', controls: { disable: true } },
  args: {
    label: 'Watchlist',
    defaultValue: 'Want',
    items: [
      { value: 'Want', label: 'Want', content: null },
      { value: 'Watched', label: 'Watched', content: null, indicator: { kind: 'count', value: 12, tone: 'neutral-primary' } },
      { value: 'Series', label: 'Series', content: null, indicator: { kind: 'dot', size: 'xs', label: 'New episodes' } },
      { value: 'YouTube', label: 'YouTube', content: null, indicator: { kind: 'compact-label', value: 'New', tone: 'action-primary' } },
    ],
  },
} satisfies Meta<typeof Tabs>

export default meta
export const Variants: StoryObj<typeof meta> = {
  name: 'Tabs',
  render: args => (
    <div className="blank-tabs-demo">
      <Tabs {...args} size="m" label="Watchlist (M)" />
      <Tabs {...args} size="s" label="Watchlist (S)" />
    </div>
  ),
}
