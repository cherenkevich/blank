import { useLayoutEffect } from 'react'
import type { ReactNode } from 'react'
import { Button } from '../src/components/Button/Button'

export function ThemeButton({ dark, onChange }: { dark: boolean; onChange: (dark: boolean) => void }) {
  return <Button label={dark ? 'Light Theme' : 'Dark Theme'} variant="secondary" onClick={() => onChange(!dark)} />
}

export function PreviewTheme({ dark, children }: { dark: boolean; children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = dark ? 'dark' : 'light'
    return () => { delete root.dataset.theme }
  }, [dark])

  return children
}
