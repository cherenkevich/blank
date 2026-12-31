import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Slider } from '../../components/Slider/Slider'
import { cssWeight, useDrivePreview } from './loading'
import { label, weight, readingStyle, type Entry } from './model'

const defaultSize = 32
const sample = 'The quick brown fox jumps over the lazy dog.'
const axisNames: Record<string, string> = { wght: 'Weight', wdth: 'Width', opsz: 'Optical Size', slnt: 'Slant' }

function useSetting<T>(name: string, initial: T) {
  const key = 'blank.fonts.drive.' + name
  const [value, set] = useState<T>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? initial }
    catch { return initial }
  })
  return [value, (next: T) => {
    set(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* Session only */ }
  }] as const
}

function supports(item: Entry, italic: boolean) {
  const axis = item.axes.ital
  return axis ? axis.min <= Number(italic) && axis.max >= Number(italic)
    : (item.slant === 'italic' || item.slant === 'oblique') === italic
}

function DriveText({ item, italic, text, setText, size, axes, reconnect, fontFeatureSettings }: {
  item: Entry; italic: boolean; text: string; setText: (text: string) => void
  size: number; axes: Record<string, number>; reconnect: ReactNode; fontFeatureSettings: string
}) {
  const { state, failed } = useDrivePreview(item)
  const previousAxes = useRef(axes)
  if (state?.item === item) previousAxes.current = axes
  const displayed = state?.item ?? item
  const family = state?.family
  const displayedAxes = state?.item === item ? axes : previousAxes.current
  const values = Object.fromEntries(Object.entries(displayed.axes).map(([tag, axis]) => {
    const value = tag === 'ital' ? Number(italic) : displayedAxes[tag] ?? axis.default
    return [tag, Math.max(axis.min, Math.min(axis.max, value))]
  }))
  const variations = Object.entries(values).map(([tag, value]) => `"${tag}" ${value}`).join(', ')
  // Match the reading sample at 16/24 and the heading at 30/36,
  // then approach the display sample's single line at 51px.
  const lineHeight = size <= 30
    ? Math.max(1.2, Math.min(1.5, 1.5 - (size - 16) * 0.3 / 14))
    : Math.max(1, 1.2 - (size - 30) * 0.2 / 21)
  const editor = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const field = editor.current
    if (!field) return
    let width = 0
    const resize = () => {
      width = field.clientWidth
      field.style.height = 'auto'
      field.style.height = field.scrollHeight + 'px'
    }
    resize()
    const observer = new ResizeObserver(() => {
      if (field.clientWidth !== width) resize()
    })
    observer.observe(field)
    return () => observer.disconnect()
  }, [text, size, family, variations, fontFeatureSettings, item, failed])

  return <div>
    {failed && !state ? <div>{item.file ? 'This font file could not be displayed.' : <>Reconnect your font folder to preview this file.{reconnect}</>}</div> : family ?
      <textarea ref={editor} rows={1} aria-label={italic ? "Italic test drive text" : "Test drive text"} spellCheck={false} autoCorrect="off" autoCapitalize="none"
        onPointerDown={event => { event.currentTarget.dataset.pointerFocus = "" }}
        onBlur={event => { delete event.currentTarget.dataset.pointerFocus }}
        value={text} placeholder="Type here" onChange={event => setText(event.currentTarget.value)}
        style={{ fontFamily: family, fontFeatureSettings, fontSize: size, lineHeight, fontWeight: cssWeight(values.wght ?? weight(displayed)),
          fontStyle: displayed.slant ?? 'normal', fontVariationSettings: variations || 'normal' }} /> : null}
  </div>
}

export function TestDrive({ styles, cutKey, reconnect, fontFeatureSettings }: { styles: Entry[]; cutKey: string; reconnect: ReactNode; fontFeatureSettings: string }) {
  const [text, setText] = useSetting('text', sample)
  const [size, setSize] = useSetting('size', defaultSize)
  const [settings, save] = useSetting<Record<string, number>>('axes.' + cutKey, {})
  const upright = styles.filter(item => supports(item, false))
  const italics = styles.filter(item => supports(item, true))
  const candidates = upright.length ? upright : styles
  const variable = candidates.filter(item => item.axes.wght)
  const weights = [...new Set(candidates.map(weight))].sort((a, b) => a - b)
  const requested = settings.wght ?? weight(readingStyle(candidates))
  const nearest = weights.reduce((best, w) => Math.abs(w - requested) < Math.abs(best - requested) ? w : best)
  const item = variable.length ? readingStyle(variable, requested)
    : readingStyle(candidates.filter(face => weight(face) === nearest), nearest)
  const axes = Object.entries(item.axes).filter(([tag]) => tag !== 'ital')
    .sort(([a], [b]) => Number(b === 'wght') - Number(a === 'wght'))
  const values = Object.fromEntries(axes.map(([tag, axis]) =>
    [tag, Math.max(axis.min, Math.min(axis.max, settings[tag] ?? axis.default))]))
  const activeWeight = values.wght ?? weight(item)
  const italicItem = upright.length && italics.length ? readingStyle(italics, activeWeight) : undefined
  const shared = { fontFeatureSettings, text, setText, size, axes: { ...values, wght: activeWeight }, reconnect }
  const defaults: Record<string, number> = { wght: weight(readingStyle(candidates)) }
  const change = (tag: string, value: number) => {
    const next = { ...settings, [tag]: value }
    if (value === (item.axes[tag]?.default ?? defaults[tag])) delete next[tag]
    save(next)
  }
  return <section className="fp-drive" aria-label="Test drive">
    <Slider label="Size" min={12} max={120} value={size} formatValue={v => v + ' px'} onValueChange={setSize} />
    {!item.axes.wght && weights.length > 1 && <Slider className="fp-weight" label="Weight"
      max={weights.length - 1} editable={false} snapOnClick={false}
      value={weights.indexOf(nearest)} onValueChange={i => change('wght', weights[i])}
      formatValue={i => weights[i] + ' ' + label(candidates.find(face => weight(face) === weights[i])!)} />}
    {axes.filter(([, axis]) => axis.max > axis.min).map(([tag, axis]) => <Slider key={tag}
      className={tag === 'wght' ? 'fp-weight' : undefined} label={axisNames[tag] || axis.name || tag}
      min={axis.min} max={axis.max} step={axis.max - axis.min <= 10 ? 0.01 : axis.max - axis.min <= 100 ? 0.1 : 1}
      value={values[tag]} onValueChange={v => change(tag, v)} />)}
    <DriveText {...shared} item={item} italic={!upright.length} />
    {italicItem && <DriveText {...shared} item={italicItem} italic />}
  </section>
}
