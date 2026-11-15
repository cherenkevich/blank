import { useId, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { Input } from '../Input/Input'
import { Segments } from '../Segments/Segments'
import type { Segment } from '../Segments/Segments'
import { Icon } from './Icon'
import type { IconName, IconVariant } from './Icon'
import catalog from './catalog.json'
import { defaultIconStrokeWidth } from './iconAssets'
import './Icon.stories.css'

const meta = {
  title: 'Blank/Components/Icon',
  component: Icon,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  args: { name: 'arrow-right', variant: 'stroke' },
} satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof meta>

const pageSize = 96
const formatCount = new Intl.NumberFormat('en')
const entries = Object.entries(catalog).map(([name, metadata]) => ({
  name: name as IconName,
  category: metadata.category,
  tooltip: `${metadata.label} (${metadata.category})`,
  search: `${name} ${metadata.label} ${metadata.category}`.toLowerCase(),
}))

const allCategories = ''
const categories = [...new Set(entries.map(entry => entry.category))].sort((a, b) => a.localeCompare(b, 'en'))
const categoryOptions = [allCategories, ...categories]

const options: readonly Segment[] = [
  {
    value: 'stroke',
    label: 'Stroke',
    panel: null,
    indicator: {
      kind: 'count',
      value: defaultIconStrokeWidth,
      tone: 'neutral-primary',
      label: `Default width ${defaultIconStrokeWidth}`,
    },
  },
  { value: 'fill', label: 'Fill', panel: null },
]

function IconCatalog() {
  const [variant, setVariant] = useState<IconVariant>('stroke')
  const [query, setQuery] = useState('')
  const categoryGroup = useId()
  const [selectedCategory, setSelectedCategory] = useState(allCategories)
  const [page, setPage] = useState(0)
  const terms = query.trim().toLowerCase().split(/\s+/)
  const categoryMatches = entries.filter(entry =>
    selectedCategory === allCategories || entry.category === selectedCategory,
  )
  const matches = categoryMatches.filter(entry => terms.every(term => entry.search.includes(term)))
  const pageCount = Math.ceil(matches.length / pageSize)

  function selectCategory(category: string) {
    setSelectedCategory(category)
    setPage(0)
  }

  function goToPage(nextPage: number) {
    flushSync(() => setPage(nextPage))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
  }

  return (
    <div className="blank-icon-catalog">
      <div className="blank-icon-catalog__categories" role="radiogroup" aria-label="Icon categories">
        {categoryOptions.map(category => (
          <label key={category} className="blank-icon-catalog__category">
            <input
              type="radio"
              name={categoryGroup}
              value={category}
              checked={category === selectedCategory}
              onChange={() => selectCategory(category)}
              onClick={() => {
                if (category !== allCategories && category === selectedCategory) {
                  selectCategory(allCategories)
                }
              }}
            />
            <Badge
              label={category || 'All'}
              size="m"
              tone={category === selectedCategory ? 'inverted' : 'default'}
            />
          </label>
        ))}
      </div>
      <search className="blank-icon-catalog__filters" aria-label="Icon filters">
        <Input
          aria-label="Search icons"
          type="search"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          leadingIcon={<Icon name="magnifying-glass" variant="stroke" />}
          placeholder={`Search ${formatCount.format(categoryMatches.length)} icons`}
          value={query}
          onChange={event => {
            setQuery(event.currentTarget.value)
            setPage(0)
          }}
        />
        <Segments
          label="Icon style"
          items={options}
          value={variant}
          layout="fill"
          onValueChange={value => setVariant(value === 'fill' ? 'fill' : 'stroke')}
        />
      </search>
      <p className="blank-icon-catalog__status" role="status">{matches.length} icons</p>
      <ul className="blank-icon-catalog__grid">
        {matches.slice(page * pageSize, (page + 1) * pageSize).map(({ name, tooltip }) => (
          <li key={name} title={tooltip}>
            <Icon name={name} variant={variant} />
            <span className="blank-icon-catalog__name">{name}</span>
          </li>
        ))}
      </ul>
      {pageCount > 1 && (
        <nav aria-label="Icon catalog pages" className="blank-icon-catalog__controls">
          <Button
            size="l"
            variant="secondary"
            icon={<Icon name="arrow-left" variant="stroke" />}
            aria-label="Previous page"
            disabled={page === 0}
            onClick={() => goToPage(page - 1)}
          />
          <span>Page {page + 1} of {pageCount}</span>
          <Button
            size="l"
            variant="secondary"
            icon={<Icon name="arrow-right" variant="stroke" />}
            aria-label="Next page"
            disabled={page + 1 === pageCount}
            onClick={() => goToPage(page + 1)}
          />
        </nav>
      )}
    </div>
  )
}

export const Catalog: Story = { name: 'Variants', render: () => <IconCatalog /> }
