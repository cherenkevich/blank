import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../components/Badge/Badge'
import { Icon } from '../components/Icon/Icon'
import { Heading } from '../components/Heading/Heading'
import { RecordCard } from './RecordCard'

const records = [
  { title: 'Selected Ambient Works 85–92', details: '1992 · 1 comment', format: '2 LPs' },
  { title: 'Walls', details: '2007 · 1 like', format: '2 LPs', edition: 'Signed' },
  { title: 'The Devil’s Walk', details: '2011', format: '1 LP' },
  { title: 'Krieg Und Frieden (Music For Theatre)', details: '2013', format: '1 LP' },
  { title: 'LP5', details: '2019', edition: 'Signed' },
  { title: 'Two Windows', details: '2017' },
  { title: 'After the Last Light', details: '2022', edition: 'Limited' },
  { title: 'Soft Geometry', details: '2024', format: '1 LP', edition: 'Color vinyl' },
  { title: 'Still Water' },
]

function RecordCollection() {
  return (
    <main className="record-collection">
      <Heading title="Record Collection" />
      <ul className="record-collection__grid" role="list">
        {records.map(({ title, details, format, edition }, index) => (
          <li key={title}>
            <RecordCard
              coverSrc={new URL(`./record-cover-${index + 1}.jpg`, import.meta.url).href}
              coverAlt=""
              title={title}
              details={details}
              badges={(format || edition) && (
                <>
                  {format && <Badge size="s" tone="always-inverted" label={format} leadingIcon={<Icon name="cd" variant="stroke" />} />}
                  {edition && <Badge size="s" tone="always-inverted" label={edition} />}
                </>
              )}
            />
          </li>
        ))}
      </ul>
    </main>
  )
}

const meta = {
  title: 'Blank/Examples/Grid',
  id: 'blank-examples-record-collection',
  component: RecordCollection,
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta<typeof RecordCollection>

export default meta
type Story = StoryObj<typeof meta>

export const Grid: Story = {}
