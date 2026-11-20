import type { Meta, StoryObj } from '@storybook/react-vite'
import type { StoryIndex } from 'storybook/internal/types'
import './Welcome.css'

const meta = {
  title: 'Blank/Welcome',
  parameters: { layout: 'fullscreen' },
} satisfies Meta

const componentPrefix = 'Blank/Components/'

export default meta
export const Default: StoryObj<typeof meta> = {
  loaders: [
    async () => {
      const response = await fetch('./index.json')
      if (!response.ok) throw new Error('Could not load the Storybook component list.')

      const index: StoryIndex = await response.json()
      const components = Object.values(index.entries)
        .filter(entry => entry.type === 'story' && entry.title.startsWith(componentPrefix))
        .map(entry => ({ id: entry.id, name: entry.title.slice(componentPrefix.length) }))
        .sort((a, b) => a.name.localeCompare(b.name, 'en'))

      return { components }
    },
  ],
  render: (_, { globals, loaded }) => {
    function storyHref(id: string) {
      const params = new URLSearchParams({ path: `/story/${id}` })
      if (globals.blankTheme === 'dark') params.set('globals', 'blankTheme:dark')
      return `./?${params}`
    }
    return (
      <main className="blank-welcome">
        <nav aria-label="Tools">
          <a href={storyHref('blank-primitives--default')} target="_top">Primitives</a>
          <a href={storyHref('blank-themes--default')} target="_top">Themes</a>
        </nav>
        <h1>Components</h1>
        <ul>
          {(loaded.components as { id: string; name: string }[]).map(({ id, name }) => (
            <li key={id}>
              <a href={storyHref(id)} target="_top">{name}</a>
            </li>
          ))}
        </ul>
      </main>
    )
  },
}
