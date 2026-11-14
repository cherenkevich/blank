import { useState } from 'react'
import { ToastViewport } from './components/Toast/Toast'
import TokenCatalog from './TokenCatalog'
import './App.css'

export default function App({ previewTheme }: { previewTheme?: 'light' | 'dark' }) {
  const [localTheme, setTheme] = useState<'light' | 'dark'>('light')
  const theme = previewTheme ?? localTheme

  return (
    <div className="token-demo" data-theme={theme}>
      <main className="token-demo__main">
        <header className="token-demo__header">
          <div>
            <p className="token-demo__eyebrow">Blank Design System</p>
            <h1>Token playground</h1>
            <p>Explore the colors, type, spacing, and shapes that make up Blank.</p>
          </div>
          {previewTheme === undefined && (
            <fieldset className="token-demo__theme">
              <legend>Preview theme</legend>
              {(['light', 'dark'] as const).map(option => (
                <label key={option}>
                  <input type="radio" name="blank-theme" checked={theme === option} onChange={() => setTheme(option)} />
                  {option === 'light' ? 'Light' : 'Dark'}
                </label>
              ))}
            </fieldset>
          )}
        </header>

        <TokenCatalog theme={theme} />
      </main>
      <ToastViewport />
    </div>
  )
}
