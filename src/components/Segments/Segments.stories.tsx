import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../Icon/Icon'
import { Segments } from './Segments'
import type { IconSegment, Segment, SegmentsProps } from './Segments'

const fillItems: Segment[] = [
  { value: 'overview', label: 'Overview', panel: null },
  { value: 'settings', label: 'Settings', panel: null },
]

const hugItems: Segment[] = [
  fillItems[0],
  { value: 'activity', label: 'Activity', panel: null },
  fillItems[1],
]

const sublineItems: Segment[] = [
  { ...hugItems[0], subline: 'Summary' },
  { ...hugItems[1], subline: 'Last 7 days', indicator: { kind: 'count', value: 3, label: '3 updates' } },
  { ...hugItems[2], subline: 'Preferences' },
]
const sublineFillItems = [sublineItems[0], sublineItems[2]]
const longLabelFillItems: Segment[] = [
  { ...sublineItems[0], label: 'Project overview', subline: 'All project information' },
  { ...sublineItems[1], label: 'Recent activity', subline: 'Updates from the last 7 days' },
  { ...sublineItems[2], label: 'Project settings', subline: 'Manage your preferences' },
]

const viewItems: IconSegment[] = [
  { value: 'grid', label: 'Grid', icon: <Icon name="layout-grid-2" variant="stroke" />, panel: null },
  { value: 'list', label: 'List', icon: <Icon name="list-bullets" variant="stroke" />, panel: null },
]

const sizes = ['xs', 's', 'm', 'l'] as const
const exampleGrid = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }

function randomizeExamples(hug: readonly Segment[]) {
  const slots = sizes.length * (hug.length + fillItems.length)
  const indicators: Segment['indicator'][] = [
    { kind: 'dot', size: 'xs', label: 'New updates' },
    { kind: 'dot', size: 'xs', label: 'New updates' },
    { kind: 'dot', size: 'xs', label: 'New updates' },
    { kind: 'dot', size: 'xs', label: 'New updates' },
    { kind: 'count', value: Math.floor(Math.random() * 9) + 1 },
    { kind: 'count', value: Math.floor(Math.random() * 90) + 10 },
    { kind: 'count', value: '99+' },
  ]
  while (indicators.length < slots) indicators.push(undefined)

  for (let index = indicators.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1))
    const indicator = indicators[index]
    indicators[index] = indicators[swap]
    indicators[swap] = indicator
  }

  const disabledSlot = Math.floor(Math.random() * slots)
  let slot = 0
  const decorate = (item: Segment): Segment => ({
    ...item,
    indicator: indicators.pop(),
    disabled: slot++ === disabledSlot,
  })
  return sizes.map(size => ({
    size,
    hug: hug.map(decorate),
    fill: fillItems.map(decorate),
  }))
}

const meta = {
  title: 'Blank/Components/Segments',
  component: Segments,
  parameters: { layout: 'padded' },
  args: { label: 'Project', items: hugItems },
} satisfies Meta<typeof Segments>

export default meta
type Story = StoryObj<typeof meta>

function Examples(args: SegmentsProps) {
  const [examples] = useState(() => randomizeExamples(args.items))

  return (
    <div style={{ ...exampleGrid, gap: 24, maxWidth: 560 }}>
      <section aria-label="Icon-only Segments" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {sizes.map(size => (
          <div key={size}>
            <Segments iconOnly label={`View mode, ${size.toUpperCase()}`} size={size} items={viewItems} />
          </div>
        ))}
      </section>
      {examples.map(({ size, hug, fill }) => (
        <div key={size} style={{ ...exampleGrid, gap: 8 }}>
          <div><Segments {...args} iconOnly={false} label={`Project ${size}, hug`} size={size} layout="hug" items={hug} /></div>
          <Segments {...args} iconOnly={false} label={`Project ${size}, fill`} size={size} layout="fill" items={fill} />
        </div>
      ))}
      <div style={{ ...exampleGrid, gap: 8 }}>
        <div><Segments {...args} iconOnly={false} label="Project L with sublines, hug" size="l" layout="hug" items={sublineItems} /></div>
        <Segments {...args} iconOnly={false} label="Project L with sublines, fill" size="l" layout="fill" items={sublineFillItems} />
        <Segments label="Project tabs with long labels" size="l" layout="fill" items={longLabelFillItems} />
      </div>
    </div>
  )
}

export const Variants: Story = {
  name: 'Segments',
  render: args => <Examples {...args} />,
}
