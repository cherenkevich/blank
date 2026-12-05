import type { Meta, StoryObj } from '@storybook/react-vite'
import { Drawer } from '../Drawer/Drawer'
import { ListItem } from '../ListItem/ListItem'
import { Heading } from '../Heading/Heading'
import { Segments } from '../Segments/Segments'
import { Tabs } from '../Tabs/Tabs'
import { Island, type IslandProps } from './Island'
import './Island.stories.css'

const meta = {
  title: 'Blank/Components/Island',
  parameters: { controls: { disable: true } },
} satisfies Meta

export default meta

type Row = {
  primary: string
  secondary: string
  detail?: string
}

function Rows({ rows }: { rows: readonly Row[] }) {
  return rows.map(({ primary, secondary, detail }, index) => (
    <ListItem
      key={primary}
      primary={primary}
      secondary={secondary}
      end={detail ? { secondary: detail } : undefined}
      edgeToEdge
      separator={index < rows.length - 1}
    />
  ))
}

const places = [
  { primary: 'Botanical garden', secondary: 'Troja', detail: 'Open until 7 pm' },
  { primary: 'Letná Park', secondary: 'Prague 7', detail: '2.4 km' },
  { primary: 'National Gallery', secondary: 'Trade Fair Palace', detail: '3.1 km' },
]
const upcoming = [
  { primary: 'Printmaking workshop', secondary: 'Sat, 28 November', detail: '10 am' },
  { primary: 'Open studio', secondary: 'Sun, 29 November', detail: '2 pm' },
  { primary: 'Winter market', secondary: 'Sat, 5 December', detail: '11 am' },
]
const past = [
  { primary: 'Architecture walk', secondary: 'Sat, 14 November', detail: '10 am' },
  { primary: 'Film screening', secondary: 'Thu, 12 November', detail: '7 pm' },
  { primary: 'Design book fair', secondary: 'Sun, 8 November', detail: '12 pm' },
]
const saved = [
  { primary: 'Night train to Vienna', secondary: 'Travel' },
  { primary: 'The Memory Police', secondary: 'Reading list' },
  { primary: 'Sunday ceramics', secondary: 'Classes' },
]
const archived = [
  { primary: 'Kyoto photo notes', secondary: 'Travel' },
  { primary: 'Letterpress basics', secondary: 'Classes' },
  { primary: 'City of Glass', secondary: 'Reading list' },
]

const examples = [
  { title: 'Places', paddingBlockStart: 'var(--blank-spacing-4)', content: <Rows rows={places} /> },
  {
    title: 'Events',
    paddingBlockStart: 'var(--blank-spacing-16)',
    content: (
      <Tabs
        label="Events"
        defaultValue="upcoming"
        items={[
          { value: 'upcoming', label: 'Upcoming', content: <Rows rows={upcoming} /> },
          { value: 'past', label: 'Past', content: <Rows rows={past} /> },
        ]}
      />
    ),
  },
  {
    title: 'Collection',
    paddingBlockStart: 'var(--blank-spacing-16)',
    content: (
      <Segments
        label="Collection"
        defaultValue="saved"
        size="s"
        layout="fill"
        items={[
          { value: 'saved', label: 'Saved', panel: <Rows rows={saved} /> },
          { value: 'archived', label: 'Archived', panel: <Rows rows={archived} /> },
        ]}
      />
    ),
  },
] satisfies { title: string; content: IslandProps['children']; paddingBlockStart: string }[]

export const Variants: StoryObj<typeof meta> = {
  name: 'Island',
  render: () => (
    <div className="blank-island-demo">
      {examples.map(({ title, content, paddingBlockStart }) => {
        const island = (
          <Island style={{ paddingBlockStart }} paddingBlockEnd={4}>
            {content}
          </Island>
        )

        return (
          <div key={title} className="blank-island-demo__example">
            {island}
            <div>
              <Drawer
                triggerLabel={`Open ${title} in Drawer`}
                title={title}
                header={<Heading as="h2" size="s" title={title} />}
              >
                <div className="blank-island-demo__drawer">
                  {island}
                </div>
              </Drawer>
            </div>
          </div>
        )
      })}
    </div>
  ),
}
