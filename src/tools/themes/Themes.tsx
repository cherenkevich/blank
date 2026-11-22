import { Collapsible } from '@base-ui/react/collapsible'
import { cloneElement, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Badge } from '../../components/Badge/Badge'
import { Button } from '../../components/Button/Button'
import { ListItem } from '../../components/ListItem/ListItem'
import { SectionHeader } from '../../components/SectionHeader/SectionHeader'
import { Segments } from '../../components/Segments/Segments'
import { Slider } from '../../components/Slider/Slider'
import { ToastViewport } from '../../components/Toast/Toast'
import { dismissToast, showToast } from '../../components/Toast/notifications'
import { pressFeedback } from '../../components/shared/press-feedback'
import { fetchSharedPalette } from '../primitives/publication'
import { fetchSharedThemes, publishThemes, themePalette } from './publication'
import { defaultThemeColor, themeColorCss, themePreviewStyles, themes } from './color-roles'
import type { ThemeColor, ThemeColors } from './color-roles'
import '../primitives/Primitives.css'
import './Themes.css'
import { ThemePreview } from './ThemePreview'

const groups = {
  layer: 'Layers',
  bg: 'Backgrounds',
  'bg-active': 'Active backgrounds',
  content: 'Content',
  'content-active': 'Active content',
  border: 'Borders',
  'border-active': 'Active borders',
  static: 'Static colors',
}

const sections = Object.entries(groups).map(([group, label]) => ({
  label,
  tokens: themes.variables.filter(variable => variable.name.split('/')[1] === group),
}))

function colorLabel(primitive: string) {
  return primitive.split('/').slice(1).join(' ').replaceAll('-', ' ')
}

function swatchBackground(color: ThemeColor) {
  const fill = themeColorCss(color)
  return `linear-gradient(${fill}, ${fill}), repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 8px 8px`
}

function centerSelectedScale(track: HTMLDivElement | null) {
  const scale = track?.querySelector('[aria-pressed="true"]')?.closest('.themes-scale')
  if (!scale || !track) return

  const target = scale.getBoundingClientRect()
  const viewport = track.getBoundingClientRect()
  track.scrollLeft += target.left + target.width / 2 - (viewport.left + viewport.width / 2)
}

const themeModes = themes.modes.map(mode => ({
  value: mode.modeId,
  label: `${mode.name} Theme`,
}))

const darkModeId = themes.modes.find(mode => mode.name === 'Dark')?.modeId

export function Themes() {
  const editor = useRef<HTMLElement>(null)
  const publicationToast = useRef<ReturnType<typeof showToast>>(undefined)
  const [modeId, setModeId] = useState(themes.defaultModeId)
  const [published, setPublished] = useState<ThemeColors>({})
  const [draft, setDraft] = useState<ThemeColors>({})
  const [palette, setPalette] = useState(() => themePalette([]))
  const scales = useMemo(() => {
    const groups = new Map<string, string[]>()
    for (const primitive of palette) {
      const family = primitive.split('/')[1]
      const shades = groups.get(family)
      if (shades) shades.push(primitive)
      else groups.set(family, [primitive])
    }
    return [...groups]
  }, [palette])
  const [revision, setRevision] = useState<string | null | undefined>(undefined)
  const [openPicker, setOpenPicker] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState<'save' | 'reset' | null>(null)
  const [status, setStatus] = useState('')
  const changed = draft !== published

  function loadSaved(saved: Awaited<ReturnType<typeof fetchSharedThemes>>) {
    setPublished(saved.colors)
    setDraft(saved.colors)
    setRevision(saved.revision)
  }

  useEffect(() => {
    let active = true
    function refreshPalette() {
      void fetchSharedPalette().then(shared => {
        if (active) setPalette(themePalette(Object.keys(shared?.palette ?? {})))
      }).catch(() => {})
    }
    refreshPalette()
    window.addEventListener('focus', refreshPalette)
    void fetchSharedThemes().then(saved => {
      if (active) loadSaved(saved)
    }).catch(() => {
      if (active) setStatus('Could not load saved themes. Use Reset to retry.')
    })
    return () => {
      active = false
      window.removeEventListener('focus', refreshPalette)
      if (publicationToast.current !== undefined) dismissToast(publicationToast.current)
    }
  }, [])

  function update(token: string, color: ThemeColor) {
    const baseline = defaultThemeColor(token, modeId)
    const saved = published[modeId]?.[token]
    const matches = (other: ThemeColor) =>
      other.primitive === color.primitive && (other.opacity ?? 100) === (color.opacity ?? 100)
    const mode = { ...draft[modeId] }
    if (saved && matches(saved)) mode[token] = saved
    else if (matches(baseline)) delete mode[token]
    else mode[token] = color
    const next = { ...draft, [modeId]: mode }
    if (!Object.keys(mode).length) delete next[modeId]
    const unchanged = Object.entries(next).every(([id, entries]) =>
      Object.keys(entries).length === Object.keys(published[id] ?? {}).length
      && Object.entries(entries).every(([name, value]) => value === published[id]?.[name]))
      && Object.keys(next).length === Object.keys(published).length
    setDraft(unchanged ? published : next)
    setStatus('')
  }

  async function reset() {
    setPending('reset')
    try {
      loadSaved(await fetchSharedThemes())
      setStatus('')
    } catch {
      setStatus('Could not load saved themes. Try Reset again.')
    } finally {
      setPending(null)
    }
  }

  function notifyPublication(title: string, tone: 'success' | 'error') {
    if (!editor.current) return
    if (publicationToast.current !== undefined) dismissToast(publicationToast.current)
    publicationToast.current = showToast({ title, tone })
  }

  async function save() {
    if (revision === undefined || pending) return
    setPending('save')
    try {
      loadSaved(await publishThemes(draft, revision))
      notifyPublication('Themes saved.', 'success')
    } catch (error) {
      notifyPublication(error instanceof Error ? error.message : 'Could not save themes.', 'error')
    } finally {
      setConfirming(false)
      setPending(null)
    }
  }

  const disabled = revision === undefined || pending !== null || confirming

  function renderPanel() {
    return (
      <div className="themes-list">
        {sections.map(({ label, tokens }) => (
          <section key={label} aria-label={label}>
            <SectionHeader>{label}</SectionHeader>
            {tokens.map(({ name }, index) => {
              const color = draft[modeId]?.[name] ?? defaultThemeColor(name, modeId)
              const pickerId = `theme-picker-${name.replaceAll('/', '-')}`
              const open = openPicker === pickerId
              const opacity = color.opacity ?? 100
              const path = name.slice(6)
              const value = `${opacity < 100 ? `${opacity}% · ` : ''}${colorLabel(color.primitive)}`
              return (
                <Collapsible.Root key={name} open={open} className="themes-token">
                  <ListItem primary={path.slice(path.lastIndexOf('/') + 1)} end={{ secondary: value }}
                    lead={<Badge kind="dot" size="s"
                      style={{ backgroundColor: themeColorCss(color), color: 'transparent' }} />}
                    hasChevron={false} separator={!open && index < tokens.length - 1}
                    action={{ onClick: () => setOpenPicker(current => current === pickerId ? null : pickerId) }}
                    renderAction={button => cloneElement(button, {
                      'aria-labelledby': undefined, 'aria-label': path, 'aria-description': value,
                      'aria-expanded': open, 'aria-controls': open ? pickerId : undefined, disabled,
                    })} />
                  <Collapsible.Panel id={pickerId} className="themes-picker" role="group"
                    aria-label={`Color for ${path}`} inert={!open}>
                    <div className="themes-swatches" ref={centerSelectedScale}>
                      {scales.map(([family, shades]) => (
                        <div className="themes-scale" key={family} role="group" aria-label={family.replaceAll('-', ' ')}>
                          {shades.map(primitive => (
                            <button key={primitive} type="button" className="themes-swatch" {...pressFeedback}
                              aria-label={colorLabel(primitive)} title={colorLabel(primitive)} aria-pressed={color.primitive === primitive}
                              style={{ background: swatchBackground({ primitive, opacity: null }) }} disabled={disabled}
                              onClick={() => update(name, { ...color, primitive })} />
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="themes-opacity">
                      <Slider label="Opacity" size="s" min={0} max={100} step={1} value={opacity} disabled={disabled}
                        formatValue={value => `${value}%`}
                        onValueChange={value => update(name, { ...color, opacity: value })} />
                    </div>
                  </Collapsible.Panel>
                </Collapsible.Root>
              )
            })}
          </section>
        ))}
      </div>
    )
  }

  return (
    <>
      <main ref={editor} className="themes" aria-label="Themes" style={revision === undefined ? undefined : themePreviewStyles(modeId, draft) as CSSProperties} data-theme={themes.modes.find(mode => mode.modeId === modeId)?.name.toLowerCase()}>
        <Segments label="Theme" size="s" layout="fill" value={modeId} items={themeModes}
          sharedPanel={renderPanel()} onValueChange={setModeId} />
        <ThemePreview darkStyles={revision === undefined || darkModeId === undefined ? undefined : themePreviewStyles(darkModeId, draft)} />
        <section className="themes-dock" aria-label="Theme settings">
          {confirming ? (
            <div className="primitives-action-pair" onKeyDown={event => {
              if (event.key === 'Escape' && !pending) setConfirming(false)
            }}>
              <Button label="Cancel" size="s" variant="secondary" fullWidth autoFocus disabled={Boolean(pending)} onClick={() => setConfirming(false)} />
              <Button label="Publish" size="s" fullWidth loading={pending === 'save'} disabled={Boolean(pending)} onClick={() => void save()} />
            </div>
          ) : (
            <div className="primitives-action-pair">
              <Button label="Reset" size="s" variant="secondary" fullWidth disabled={Boolean(pending) || (!changed && revision !== undefined)}
                loading={pending === 'reset'} onClick={() => void reset()} />
              <Button label="Apply" size="s" fullWidth disabled={!changed || disabled} onClick={() => setConfirming(true)} />
            </div>
          )}
          <p className="primitives-status" role="status">{status}</p>
        </section>
      </main>
      <ToastViewport position="top-right" />
    </>
  )
}
