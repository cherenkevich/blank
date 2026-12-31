import { flushSync } from 'react-dom'
import { useEffect, useId, useRef, useState, type ComponentPropsWithRef } from 'react'
import { showToast } from '../../components/Toast/notifications'
import { Drawer } from '../../components/Drawer/Drawer'
import { Heading } from '../../components/Heading/Heading'
import { ListItem } from '../../components/ListItem/ListItem'
import { ButtonGroup } from '../../components/ButtonGroup/ButtonGroup'
import { Slider } from '../../components/Slider/Slider'
import { Select } from '../../components/Select/Select'
import { apply, current, defaults, publisher, ready, roles, type Role, type Choice } from './assignments'
import { closest, label, weight, type Entry } from './model'
import { readPreview } from './cache'
import { usePreview, cssWeight } from './loading'
import { FeatureBar } from './FeatureBar'
import { useFeatures } from './useFeatures'
import { previewFeatures } from './featureNames'
import type { taggedCuts } from './tags'

type Cut = ReturnType<typeof taggedCuts>[number]
const slots = ['Default', 'Emphasis', 'Label']

function choose(styles: Entry[], target: number) {
  const item = closest(styles, target)
  const axis = item.axes.wght
  return { id: item.id, weight: cssWeight(axis ? Math.max(axis.min, Math.min(target, axis.max)) : weight(item)) }
}

function WeightRow({ styles, choice, index, separator, change }: {
  styles: Entry[]; choice: Choice; index: number; separator: boolean; change: (choice: Choice) => void
}) {
  const item = styles.find(entry => entry.id === choice.id)!
  const axis = item.axes.wght
  return <>
    <ListItem primary={slots[index]} separator={separator && !axis} trail={
      <Select aria-label={slots[index]} value={choice.id} onChange={event => {
        const next = styles.find(entry => entry.id === event.target.value)!
        change(choose([next], choice.weight))
      }}>
        {styles.map(entry => <option key={entry.id} value={entry.id}>
          {!entry.axes.wght && weight(entry) + ' · '}{label(entry)}
        </option>)}
      </Select>
    } />
    {axis && <div className="fp-axis">
      <Slider label="Weight" size="s" min={cssWeight(axis.min)} max={cssWeight(axis.max)}
        value={choice.weight} onValueChange={value => change({ ...choice, weight: value })} />
    </div>}
  </>
}

function Editor({ cut, role, close, id, pending, setPending }: {
  cut: Cut; role: Role; close: () => void; id: string; pending: boolean; setPending: (busy: boolean) => void
}) {
  const saved = current.get(role)
  const edit = saved?.key === cut.key ? saved : undefined
  const [choices, setChoices] = useState(() => defaults[role].map((target, i) => {
    const old = edit?.choices[i]
    return old && cut.styles.some(entry => entry.id === old.id) ? old : choose(cut.styles, target)
  }))
  const [preview] = useState(() => {
    try { return localStorage.getItem('blank.fonts.opentype.' + cut.key) ?? '[]' } catch { return '[]' }
  })
  const [settings, update] = useState<Record<string, boolean>>(() => {
    let tags: string[] = []
    try {
      const value = JSON.parse(preview)
      if (Array.isArray(value)) tags = value
    } catch { /* Ignore malformed preview settings. */ }
    if (edit && (edit.preview ?? '[]') === preview) tags = edit.features
    return Object.fromEntries(previewFeatures(cut.item.features).filter(tag => tags.includes(tag) &&
      !(tag === 'smcp' && tags.includes('c2sc'))).map(tag => [tag, true]))
  })
  const { family } = usePreview(cut.item, 'eager')
  const { tags, labels } = useFeatures(cut.item, settings)
  const features = Object.keys(settings).filter(tag => settings[tag])
  if (settings.c2sc && cut.item.features.includes('smcp')) features.push('smcp')
  const [error, setError] = useState('')
  async function save() {
    setPending(true)
    try {
      const files: Record<string, ArrayBuffer> = {}
      for (const { id } of choices) {
        if (files[id]) continue
        const bytes = await (cut.styles.find(entry => entry.id === id)?.file?.arrayBuffer() ?? readPreview(id))
        if (!bytes) throw new Error('Missing file')
        files[id] = bytes
      }
      await apply(role, { key: cut.key, name: cut.name, preview, features, choices, files })
      setPending(false)
      close()
      showToast({ title: cut.name + (publisher ? ' published to ' : ' applied to ') + role, tone: 'success' })
    } catch {
      setError(publisher ? 'Could not publish. Check your sign-in, connection and file size (16 MB per font).' : 'Could not save this font. Check browser storage and reconnect your font folder.')
      setPending(false)
    }
  }
  return <form id={id} className="fp-assignment" inert={pending} onSubmit={event => {
    event.preventDefault()
    void save()
  }}>
    <FeatureBar item={cut.item} family={family} settings={settings} updateSettings={update} features={tags} labels={labels} />
    {choices.map((choice, index) => <WeightRow key={index} choice={choice} index={index} styles={cut.styles}
      separator={index < choices.length - 1}
      change={next => setChoices(choices.map((old, i) => i === index ? next : old))} />)}
    {error && <div role="alert">{error}</div>}
  </form>
}

function ApplyTrigger({ children: _children, ...props }: ComponentPropsWithRef<'button'>) {
  return <ButtonGroup size="s" layout="horizontal" primary={{ ...props, label: 'Apply font' }} />
}

export function FontActions({ cut }: { cut: Cut }) {
  const id = useId()
  const [role, select] = useState<Role>()
  const [loaded, setLoaded] = useState(false)
  const [pending, setPending] = useState(false)
  useEffect(() => { void ready.then(() => setLoaded(true)) }, [])
  const list = useRef<HTMLDivElement>(null)
  const pointer = useRef(false)
  function chooseRole(target?: Role, source: HTMLElement | null = list.current) {
    const drawer = source?.closest<HTMLElement>('.blank-drawer')
    if (!drawer) return select(target)
    const previous = drawer.offsetHeight
    flushSync(() => select(target))
    drawer.focus({ preventScroll: true })
    if (!pointer.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const delta = drawer.offsetHeight - previous
    const timing = { duration: 300, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
    // Leave Vaul's drag transform intact and keep the footer at the viewport edge.
    drawer.animate([{ translate: '0 ' + delta + 'px' }, { translate: '0 0' }], timing)
    drawer.querySelector('.blank-drawer__footer')?.animate(
      [{ translate: '0 ' + -delta + 'px' }, { translate: '0 0' }], timing)
    drawer.querySelector('.blank-drawer__content')?.animate(
      [{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' })
  }
  const title = 'Apply ' + cut.name + ' to' + (role ? ' ' + role : '')
  return <section className="fp-dock" aria-label="Font settings">
    <Drawer triggerLabel="Apply font" autoFocus={false} title={title}
      trigger={<ApplyTrigger disabled={!loaded || pending} onClick={() => select(undefined)} />}
      header={<Heading as="h2" size="s" title={title} />}
      footer={close => role
        ? <ButtonGroup layout="horizontal" secondary={{ label: 'Back', disabled: pending, onClick: event => {
            pointer.current = event.detail > 0
            chooseRole(undefined, event.currentTarget)
          } }}
            primary={{ label: (publisher ? 'Publish to ' : 'Apply to ') + role, type: 'submit', form: id, loading: pending }} />
        : <ButtonGroup rows={[[{ label: 'Cancel', variant: 'secondary', onClick: close }]]} />}>
      {close => role ? <Editor {...{ cut, role, close, id, pending, setPending }} /> :
        <div className="fp-roles" ref={list} onPointerDownCapture={() => { pointer.current = true }}
          onKeyDownCapture={() => { pointer.current = false }}>
          {roles.map((target, index) => {
            const saved = current.get(target)
            return <ListItem key={target} primary={(saved?.key === cut.key ? 'Edit ' : '') + target}
              layout="regular" secondary={'Currently using ' + (saved?.name ?? 'Inter')}
              separator={index < roles.length - 1} action={{ onClick: () => chooseRole(target) }} />
          })}
        </div>}
    </Drawer>
  </section>
}
