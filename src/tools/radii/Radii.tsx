import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Avatar } from '../../components/Avatar/Avatar'
import { Badge } from '../../components/Badge/Badge'
import { Button } from '../../components/Button/Button'
import { Checkbox } from '../../components/Checkbox/Checkbox'
import { Island } from '../../components/Island/Island'
import { ListItem } from '../../components/ListItem/ListItem'
import { Snackbar } from '../../components/Snackbar/Snackbar'
import { Counter } from '../../components/Counter/Counter'
import { Date } from '../../components/Date/Date'
import { FeaturedIcon } from '../../components/FeaturedIcon/FeaturedIcon'
import { Flag } from '../../components/Flag/Flag'
import { Icon } from '../../components/Icon/Icon'
import { Image } from '../../components/Image/Image'
import { Input } from '../../components/Input/Input'
import { Menu } from '../../components/Menu/Menu'
import { Segments } from '../../components/Segments/Segments'
import { Slider } from '../../components/Slider/Slider'
import { Tabs } from '../../components/Tabs/Tabs'
import { Toggle } from '../../components/Toggle/Toggle'
import { BadgeMarker } from '../../components/Badge/BadgeMarker'
import poster from '../../storybook/assets/images/poster.png'
import { PublicationActions } from '../primitives/PublicationActions'
import { ToastViewport } from '../../components/Toast/Toast'
import { dismissToast, showToast } from '../../components/Toast/notifications'
import { PublicationPinRequired } from '../primitives/publication-auth'
import { refreshPublishedStyles } from '../primitives/published-styles'
import { bundled, declarations, families, readRadii, validScale, validShapes, validSmoothing, type Publication, type Shapes } from './model'
import './Radii.css'

const modes = [{ value: 'auto', label: 'Auto' }, { value: 'full', label: 'Full' }]
const items = ['Day', 'Week', 'Month'].map(label => ({ label, value: label, content: null }))
const controls = ['xs', 's', 'm', 'l'] as const
const small = ['s', 'm'] as const

function PreviewButton({ size }: { size: typeof controls[number] }) {
  const [pressed, setPressed] = useState(false)
  return <Button size={size} label="Save" aria-label={`Save ${size.toUpperCase()}`} variant={pressed ? 'secondary' : 'primary'}
    aria-pressed={pressed} onClick={() => setPressed(!pressed)} />
}

function PreviewToolbar() {
  const [selected, setSelected] = useState('Left')
  return (
    <Menu popup aria-orientation="horizontal" role="group" aria-label="Alignment">
      {['Left', 'Center', 'Right'].map(label => (
        <Button key={label} className="blank-menu__action" label={label} variant="tertiary"
          aria-pressed={selected === label} onClick={() => setSelected(label)} />
      ))}
    </Menu>
  )
}

const examples: Record<string, { name: string; example: ReactNode }> = {
  avatar: { name: 'Avatar', example: (['s', 'm', 'l', 'xl'] as const).map(size =>
    <Avatar key={size} size={size} name="Sam Lee" />) },
  badge: { name: 'Badge', example: <>
    <Badge size="xxs" tone="filled" icon={<Icon name="heart" variant="fill" />} accessibleLabel="Liked" />
    {(['xs', 's', 'm', 'l', 'xl'] as const).map(size => <Badge key={size} size={size} label="New" tone="filled" />)}
  </> },
  'badge-marker': { name: 'Badge marker', example: <>
    <BadgeMarker kind="dot" size="xs" />
    <BadgeMarker kind="dot" size="xs-large" />
    {small.map(size => <BadgeMarker key={size} size={size} kind="count" value={3} />)}
  </> },
  button: { name: 'Button', example: controls.map(size => <PreviewButton key={size} size={size} />) },
  checkbox: { name: 'Checkbox', example: <>
    <Checkbox label="Email" defaultChecked />
    <Checkbox label="Push notifications" />
  </> },
  counter: { name: 'Counter', example: <>
    <Counter value={5} /><Counter size="l" value={5} />
  </> },
  date: { name: 'Date', example: <Date day={18} month="Jun" /> },
  'featured-icon': { name: 'Featured icon', example: ([40, 56, 80] as const).map(size =>
    <FeaturedIcon key={size} size={size} name="user" />) },
  flag: { name: 'Flag', example: [16, 20, 24, 32, 40].map(size => <Flag key={size} size={size} code="cz" />) },
  image: { name: 'Image', example: <>
    {(['s', 'm', 'l', 'xl'] as const).map(size => <Image key={size} size={size} src={poster} alt="" />)}
    <Image size="full-width" ratio={3 / 2} src={poster} alt="" />
  </> },
  input: { name: 'Input', example: (['s', 'm', 'l'] as const).map(size =>
    <Input key={size} size={size} aria-label={`Name ${size}`} placeholder={`Name · ${size.toUpperCase()}`} />) },
  island: { name: 'Island', example: <Island>
    <ListItem primary="Botanical garden" secondary="Troja" end={{ secondary: '2.4 km' }} edgeToEdge separator />
    <ListItem primary="Letná Park" secondary="Prague 7" end={{ secondary: '3.1 km' }} edgeToEdge />
  </Island> },
  'menu-action': { name: 'Menu action', example: <PreviewToolbar /> },
  segments: { name: 'Segments', example: controls.map(size =>
    <div key={size}><Segments size={size} label={`Period ${size}`} layout="fill" items={items} /></div>) },
  slider: { name: 'Slider', example: controls.map(size =>
    <Slider key={size} size={size} label={`Zoom · ${size.toUpperCase()}`} defaultValue={60} />) },
  snackbar: { name: 'Snackbar', example: <div className="radii-snackbars" data-theme="dark" data-inherit-floating="">
    <Snackbar className="blank-toast" fit="tight" layout="hug" title="Link copied" />
    <Snackbar className="blank-toast" fit="normal" layout="horizontal" title="Saved to favorites"
      leading={<Icon name="circle-check" variant="stroke" />} />
    <Snackbar className="blank-toast" title="Download complete" description="Your map is available offline." />
  </div> },
  tabs: { name: 'Tabs', example: small.map(size =>
    <Tabs key={size} size={size} label={`View ${size}`} items={items} defaultValue="Day" />) },
  toggle: { name: 'Toggle', example: small.map(size =>
    <Toggle key={size} size={size} aria-label={`Enabled ${size}`} defaultChecked />) },
}

// Full is 999px. Interpolate only the visible range of each surface.
function visibleRadius(element: HTMLElement) {
  return Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius),
    element.offsetWidth / 2, element.offsetHeight / 2)
}

function RadiusPreview({ family, radius, children }: { family: string; radius: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const preview = ref.current!
    const property = `--blank-shape-${family}`
    const animate = preview.style.getPropertyValue(property) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    const surfaces = animate ? Array.from(preview.querySelectorAll<HTMLElement>('*:not(svg, svg *)')) : []
    const before = surfaces.map(visibleRadius)
    for (const animation of preview.getAnimations({ subtree: true })) {
      if (animation.id === 'radii-preview') animation.cancel()
    }
    preview.style.setProperty(property, radius)
    const after = surfaces.map(visibleRadius)
    surfaces.forEach((element, index) => {
      if (before[index] === after[index]) return
      element.animate({ borderRadius: [before[index] + 'px', after[index] + 'px'] }, {
        id: 'radii-preview', duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
      })
    })
  }, [family, radius])
  return <div ref={ref} className="radii-preview">{children}</div>
}

async function request(publication?: Publication, pin?: string): Promise<Publication> {
  const response = await fetch('/api/primitivo/palette?collection=radii', publication ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...publication, pin }),
  } : { cache: 'no-store' })
  if (response.status === 401) throw new PublicationPinRequired()
  const data = await response.json()
  if (!response.ok) throw new Error(data?.error ?? 'Could not access radii.')
  if (data === null && !publication) return { revision: null, ...bundled }
  const { shapes, smoothing, scale } = readRadii(data.css)
  // Older publications predate these three configurable families.
  for (const key of ['checkbox', 'island', 'snackbar']) shapes[key] ??= 'auto'
  if (!validShapes(shapes, families) || !validScale(scale) || !validSmoothing(smoothing) || typeof data.revision !== 'string') {
    throw new Error('Invalid saved radii.')
  }
  return { revision: data.revision, shapes, smoothing, scale }
}

export function Radii() {
  const [saved, setSaved] = useState<Publication>()
  const [draft, setDraft] = useState<Shapes>(bundled.shapes)
  const [scale, setScale] = useState(bundled.scale)
  const [smoothing, setSmoothing] = useState(bundled.smoothing)
  const [pending, setPending] = useState<'load' | 'reset' | 'save' | null>('load')
  const [confirming, setConfirming] = useState(false)
  const publicationToast = useRef<ReturnType<typeof showToast>>(undefined)
  useEffect(() => () => {
    if (publicationToast.current !== undefined) dismissToast(publicationToast.current)
  }, [])

  function notify(title: string, tone: 'success' | 'error') {
    if (publicationToast.current !== undefined) dismissToast(publicationToast.current)
    publicationToast.current = showToast({ title, tone })
  }

  const [enterPin, setEnterPin] = useState(false)
  const [message, setMessage] = useState('')
  const [reload, setReload] = useState(0)
  useEffect(() => {
    let active = true
    request().then(data => {
      if (active) {
        setSaved(data)
        setDraft(data.shapes)
        setScale(data.scale)
        setSmoothing(data.smoothing)
      }
    }).catch(error => {
      if (active) setMessage(error.message)
    }).finally(() => { if (active) setPending(null) })
    return () => { active = false }
  }, [reload])

  async function publish(pin?: string) {
    if (!saved || pending) return
    setPending('save')
    setMessage('')
    try {
      const data = await request({ revision: saved.revision, shapes: draft, scale, smoothing }, pin)
      setSaved(data)
      setDraft(data.shapes)
      setEnterPin(false)
      setConfirming(false)
      notify('Radii saved.', 'success')
      refreshPublishedStyles(true)
    } catch (error) {
      if (error instanceof PublicationPinRequired && pin === undefined) setEnterPin(true)
      else notify(error instanceof Error ? error.message : 'Could not publish radii.', 'error')
    } finally {
      setPending(null)
    }
  }

  const changed = Boolean(saved && (saved.scale !== scale || saved.smoothing !== smoothing || families.some(key => saved.shapes[key] !== draft[key])))
  const disabled = Boolean(pending) || !saved || confirming
  const style = declarations(draft)
  const settings = { '--blank-radius-scale': scale, '--blank-corner-smoothing': smoothing }
  return (
    <>
      <main className="radii" data-component-demo="default" style={{
        ...settings, '--blank-shape-segments': style['--blank-shape-segments'],
      } as CSSProperties}>
        <div className="radii-scale" aria-label="Size and automatic radius in pixels">
          {[16, 20, 24, 28, 32, 36, 40, 48, 56].map(size =>
            <span key={size}><i className="radii-sample" style={{ '--blank-shape-size': size + 'px' } as CSSProperties} />
              {size} → {Math.min(size / 2, Math.min(12, Math.ceil(size / 8) * 2) * scale / 100)}
            </span>)}
        </div>
        <div inert={disabled}>
          {families.map(key => {
            const { name, example } = examples[key]
            return (
              <section key={key} data-family={key} className="radii-row">
                <h2>{name}</h2>
                <Segments label={name + ' radius'} items={draft[key] === 'none' ? [{ value: 'none', label: 'None' }, ...modes] : modes} size="xs" value={draft[key]}
                  onValueChange={value => {
                    if (value !== 'none' && value !== 'auto' && value !== 'full') return
                    setDraft(current => ({ ...current, [key]: value }))
                    setMessage('')
                  }} />
                <RadiusPreview family={key} radius={style[`--blank-shape-${key}`]}>{example}</RadiusPreview>
              </section>
            )
          })}
        </div>
      </main>
      <section className="radii-dock" aria-label="Radii settings" style={{
        ...settings,
        '--blank-shape-slider': style['--blank-shape-slider'],
        '--blank-shape-button': style['--blank-shape-button'],
      } as CSSProperties}>
        <div className="radii-smoothing" inert={disabled}>
          <Slider size="s" label="Auto radius" min={0} max={200} step={1} value={scale}
            formatValue={value => value + '%'} onValueChange={value => {
              setScale(value)
              setMessage('')
            }} />
          <Slider size="s" label="Corner smoothing" min={1} max={2} step={0.01} value={smoothing}
            formatValue={value => value.toFixed(2)}
            onValueChange={value => {
              setSmoothing(value)
              setMessage('')
            }} />
        </div>
        <PublicationActions loaded={Boolean(saved)} changed={changed} confirming={confirming}
          enteringPin={enterPin} pending={pending} status={message} onConfirm={setConfirming}
          onBack={() => setEnterPin(false)} save={publish} reset={() => {
            setPending('reset')
            setMessage('')
            setReload(n => n + 1)
          }} />
      </section>
      <ToastViewport position="top-right" />
    </>
  )
}
