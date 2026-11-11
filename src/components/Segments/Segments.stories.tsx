import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Segments } from './Segments'
import type { Segment, SegmentsProps } from './Segments'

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
  { ...hugItems[1], subline: 'Last 7 days', indicator: { kind: 'text', value: 3, label: '3 updates' } },
  { ...hugItems[2], subline: 'Preferences' },
]
const sublineFillItems = [sublineItems[0], sublineItems[2]]

const sizes = ['xs', 's', 'm', 'l'] as const

function randomizeExamples(hug: readonly Segment[]) {
  const slots = sizes.length * (hug.length + fillItems.length)
  const indicators: Segment['indicator'][] = [
    { kind: 'dot', size: 'xs', label: 'New updates' },
    { kind: 'dot', size: 's', label: 'New updates' },
    { kind: 'hidden', size: 's', label: 'New updates' },
    { kind: 'hidden', size: 'm', label: 'New updates' },
    { kind: 'text', value: Math.floor(Math.random() * 9) + 1, size: 's' },
    { kind: 'text', value: Math.floor(Math.random() * 90) + 10, size: 'm' },
    { kind: 'text', value: '99+', size: 'm' },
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
    <div style={{ display: 'grid', gap: 24, maxWidth: 560 }}>
      {examples.map(({ size, hug, fill }) => (
        <div key={size} style={{ display: 'grid', gap: 8 }}>
          <div><Segments {...args} label={`Project ${size}, hug`} size={size} layout="hug" items={hug} /></div>
          <Segments {...args} label={`Project ${size}, fill`} size={size} layout="fill" items={fill} />
        </div>
      ))}
      <div style={{ display: 'grid', gap: 8 }}>
        <div><Segments {...args} label="Project L with sublines, hug" size="l" layout="hug" items={sublineItems} /></div>
        <Segments {...args} label="Project L with sublines, fill" size="l" layout="fill" items={sublineFillItems} />
      </div>
    </div>
  )
}

export const Variants: Story = {
  render: args => <Examples {...args} />,
}
