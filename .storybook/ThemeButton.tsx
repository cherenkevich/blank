import { useLayoutEffect } from 'react'
import type { ReactNode } from 'react'
import { Button } from '../src/components/Button/Button'

const themeKey = 'blank.preview.theme'

export function getPreviewTheme() {
  try {
    return localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function savePreviewTheme(dark: boolean) {
  try {
    localStorage.setItem(themeKey, dark ? 'dark' : 'light')
  } catch {
    // Switching still works when browser storage is disabled.
  }
}

export function ThemeButton({ dark, onChange }: { dark: boolean; onChange: (dark: boolean) => void }) {
  function toggleTheme() {
    savePreviewTheme(!dark)
    onChange(!dark)
  }

  return <Button label={dark ? 'Light Theme' : 'Dark Theme'} variant="secondary" onClick={toggleTheme} />
}

export function PreviewTheme({ dark, children }: { dark: boolean; children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = dark ? 'dark' : 'light'
    return () => { delete root.dataset.theme }
  }, [dark])

  return children
}
