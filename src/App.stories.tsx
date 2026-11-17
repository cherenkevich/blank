import type { Meta, StoryObj } from '@storybook/react-vite'
import TokenCatalog from './TokenCatalog'
import './App.css'

const meta = {
  title: 'Blank/Welcome',
  parameters: { layout: 'fullscreen' },
} satisfies Meta

const shadows = [
  ['Elevation S', 'elevation-s'],
  ['Elevation M', 'elevation-m'],
  ['Elevation L', 'elevation-l'],
  ['Elevation XL', 'elevation-xl'],
  ['Elevation XXL', 'elevation-xxl'],
]

export default meta
export const Default: StoryObj<typeof meta> = {
  render: (_, { globals }) => (
    <main className="token-demo">
      <ul className="token-demo__shadows" aria-label="Shadow styles">
        {shadows.map(([label, token]) => (
          <li key={token} style={{ boxShadow: `var(--blank-shadow-${token})` }}>{label}</li>
        ))}
      </ul>
      <div className="token-demo__main">
        <header className="token-demo__header">
          <div>
            <p className="token-demo__eyebrow">Blank Design System</p>
            <h1>Token playground</h1>
            <p>Explore the colors, type, spacing, and shapes that make up Blank.</p>
          </div>
        </header>
        <TokenCatalog theme={globals.blankTheme === 'dark' ? 'dark' : 'light'} />
      </div>
    </main>
  ),
}
