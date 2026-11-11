import { useLayoutEffect } from 'react'
import { Toggle } from '../src/components/Toggle/Toggle'

export function ThemeToggle({ dark, onChange }: { dark: boolean; onChange: (dark: boolean) => void }) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = dark ? 'dark' : 'light'
    return () => { delete root.dataset.theme }
  }, [dark])

  return (
    <div className="blank-preview-theme">
      <Toggle label="Dark mode" size="s" checked={dark} onChange={event => onChange(event.currentTarget.checked)} />
    </div>
  )
}
