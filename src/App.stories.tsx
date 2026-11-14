import type { Meta, StoryObj } from '@storybook/react-vite'
import TokenCatalog from './TokenCatalog'
import './App.css'

const meta = {
  title: 'Blank/Welcome',
} satisfies Meta

export default meta
export const Default: StoryObj<typeof meta> = {
  render: (_, { globals }) => (
    <div className="token-demo">
      <main className="token-demo__main">
        <header className="token-demo__header">
          <div>
            <p className="token-demo__eyebrow">Blank Design System</p>
            <h1>Token playground</h1>
            <p>Explore the colors, type, spacing, and shapes that make up Blank.</p>
          </div>
        </header>
        <TokenCatalog theme={globals.blankTheme === 'dark' ? 'dark' : 'light'} />
      </main>
    </div>
  ),
}
