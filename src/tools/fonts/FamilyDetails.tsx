import type { GalleryPicture } from './gallery'
import { CharacterGrid } from './CharacterGrid'
import { CafeSample } from './CafeSample'
import { cutLabels } from './cutOrder'
import { familyDescription } from './catalog/descriptions'
import { TestDrive } from './TestDrive'
import { Separator } from '../../components/Separator/Separator'
import { Badge } from '../../components/Badge/Badge'
import { Icon } from '../../components/Icon/Icon'
import { Button } from '../../components/Button/Button'
import { FeatureBar } from './FeatureBar'
import { useFeatures } from './useFeatures'
import { previewFeatures } from './featureNames'
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Tabs } from '../../components/Tabs/Tabs'
import { displayWeights, type Entry, label, weight } from './model'
import { usePreview } from './loading'
import { abbreviations, type taggedCuts, type Tag } from './tags'
import { traits } from './filters'

const displayCopy: Record<number, [string, string, string]> = {
  400: ['Regular', 'DankaOrange', 'NORTH SEA'],
  500: ['Medium', 'Studio One', 'VOGUE'],
  700: ['Bold', 'New York City', 'FILM CLUB'],
  900: ['Black', 'Kodak', 'AFTER DARK'],
}

const displaySentences: Record<number, [string, string]> = {
  400: [
    'We took the last train to the coast and walked down to the sea in the dark.',
    'THE TIDE HAD WASHED AWAY EVERY FOOTPRINT ON THE BEACH BY MORNING.',
  ],
  500: [
    'A red kite hung above the pier as the fishing boats came in one by one.',
    'THE WIND PICKED UP AT NOON AND BLEW OUR MAP HALFWAY ACROSS THE BAY.',
  ],
  700: [
    'Someone had left an upright piano on the sand beside the lifeguard tower.',
    'NOBODY KNEW HOW IT GOT THERE OR WHY THE KEYS WERE STILL IN TUNE.',
  ],
  900: [
    'By sunset we all knew the tune, even the little boy selling ice cream.',
    'WE SANG IT ALL THE WAY HOME AND MISSED OUR STOP BY THREE STATIONS.',
  ],
}

const italicCopy: Record<number, [string, string]> = {
  400: ['Veloura', 'SALT RADIO'],
  500: ['Juno Ferry', 'PLUME'],
  700: ['Lucky Fig', 'NIGHT SWIM'],
  900: ['Zaffo', 'HOT VINYL'],
}

const italicSentences: Record<number, [string, string]> = {
  400: [
    'The hotel kept a drawer full of postcards that nobody had sent.',
    'EVERY SINGLE ONE WAS ADDRESSED TO THE SAME WOMAN IN ROME.',
  ],
  500: [
    'On the back of each card, someone had drawn a tiny blue fish.',
    'HOLD THEM UP TO THE LIGHT AND YOU COULD SEE THE BONES.',
  ],
  700: [
    'We lined them up by date along the polished edge of the bar.',
    'THE BARMAN TOOK ONE LOOK AND TURNED THE WHOLE ROW OVER.',
  ],
  900: [
    'Then he flicked through the stack with his thumb.',
    'THE FISH SWAM ALL THE WAY FROM NAPLES TO MARSEILLE.',
  ],
}

const displayWordKey = 'blank.fonts.displayWord'

function DisplayPair({ item, value, italic, settings, sentences, word, updateWord }: { updateWord: (text: string) => void; word: string; italic: boolean; sentences: boolean; item: Entry; value: number; settings: string[] }) {
  const { ref, family, failed } = usePreview(item, 'eager')
  const featureKey = settings.join(', ')
  const [name, short, upper] = displayCopy[value]
  const [mixed, caps] = italic ? italicCopy[value] : [short, upper]
  const [editing, setEditing] = useState<number | null>(null)
  useLayoutEffect(() => {
    const box = ref.current
    if (!box || sentences || !family) return
    const lines = box.querySelectorAll<HTMLElement>('.fp-display-line')
    lines.forEach((line, index) => {
      // Leave the active DOM selection and IME composition to the browser.
      const next = word || (index ? caps : mixed)
      if (editing !== index && line.textContent !== next) line.textContent = next
    })
    let previousWidth = 0
    const viewport = window.visualViewport ?? window
    let previousLimit = 0
    const fit = (width: number) => {
      const limit = word ? Math.min(192, (window.visualViewport?.height ?? window.innerHeight) * 0.4) : Infinity
      if (!width || (width === previousWidth && limit === previousLimit)) return
      previousLimit = limit
      previousWidth = width
      for (const line of lines) {
        if (!line.textContent?.trim()) continue
        let size = parseFloat(getComputedStyle(line).fontSize)
        if (size > limit) {
          size = limit
          line.style.fontSize = size + 'px'
        }
        // Optical sizing can change the proportions as the font grows.
        for (let pass = 0; pass < 5; pass++) {
          const measured = line.getBoundingClientRect().width
          if (!measured || Math.abs(width - measured) < 0.25) break
          const next = Math.min(limit, size * width / measured)
          if (next === size) break
          size = next
          line.style.fontSize = size + 'px'
        }
      }
    }
    const resize = () => fit(box.getBoundingClientRect().width)
    resize()
    const observer = new ResizeObserver(([entry]) => fit(entry.contentRect.width))
    observer.observe(box)
    if (word) viewport.addEventListener('resize', resize)
    return () => {
      observer.disconnect()
      viewport.removeEventListener('resize', resize)
    }
  }, [ref, family, sentences, featureKey, mixed, caps, word, editing])
  const phrases = italic ? italicSentences[value] : displaySentences[value]
  const capsStyle = {
    fontFeatureSettings: [...settings, '"case"', '"cpsp"'].join(', '),
    textTransform: 'uppercase',
  } as const
  return <div ref={ref} className="fp-display-pair" data-sentences={sentences || undefined} role="group" aria-label={italic ? name + ' Italic' : name} data-missing={failed || undefined}>
    <div style={{ fontFamily: family, fontWeight: value, fontStyle: item.slant ?? 'normal',
      fontVariationSettings: item.axes.ital ? `"ital" ${Number(italic)}` : undefined, visibility: family ? 'visible' : 'hidden' }}>
      {phrases.map((phrase, index) => {
        const className = index ? 'fp-display-line fp-caps' : 'fp-display-line'
        const style = index ? capsStyle : undefined
        return <div key={index} className="fp-display-example">
          {sentences ? <div className={className} style={style}>{phrase}</div> :
            <div className={className} style={style} contentEditable="plaintext-only"
              role="textbox" aria-label={index ? 'Uppercase display text' : 'Display text'}
              autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="done"
              onFocus={() => setEditing(index)}
              onClick={event => {
                const selection = window.getSelection()
                if (event.detail !== 1 || !selection?.isCollapsed) return
                const range = document.caretRangeFromPoint?.(event.clientX, event.clientY)
                if (range && event.currentTarget.contains(range.startContainer)) {
                  selection.collapse(range.startContainer, range.startOffset)
                }
              }}
              onInput={event => updateWord((event.currentTarget.textContent ?? '').replace(/[\r\n]+/g, ' '))}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  event.currentTarget.blur()
                }
              }}
              onBlur={() => setEditing(null)} />}
        </div>
      })}
    </div>
  </div>
}

function ReadingSample({ item, styles, cutKey, reconnect, selected, images, title }: { images?: GalleryPicture[]; title: string; styles: Entry[]; selected: Tag[]; item: Entry; cutKey: string; reconnect: ReactNode }) {
  const [input, setInput] = useState(() => {
    try { return localStorage.getItem(displayWordKey) ?? '' } catch { return '' }
  })
  const word = input.trim()
  const updateWord = (text: string) => {
    setInput(text)
    try {
      if (text.trim()) localStorage.setItem(displayWordKey, text)
      else localStorage.removeItem(displayWordKey)
    } catch { /* Keep the preview usable when storage is disabled. */ }
  }
  const display = useMemo(() => displayWeights(styles), [styles])
  const showDisplay = !selected.length || selected.includes('Display')
  const showUI = !selected.length || selected.includes('UI')
  const showText = showUI || selected.includes('Text')
  const { ref, family, failed } = usePreview(item, 'eager')
  const storageKey = 'blank.fonts.opentype.' + cutKey
  const [settings, setSettings] = useState<Record<string, boolean>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
      if (Array.isArray(saved)) {
        return Object.fromEntries(previewFeatures(item.features)
          .filter(tag => saved.includes(tag) && !(tag === 'smcp' && saved.includes('c2sc') && item.features.includes('c2sc')))
          .map(tag => [tag, true]))
      }
    } catch { /* Invalid or unavailable storage starts with the font defaults. */ }
    return {}
  })
  function updateSettings(next: Record<string, boolean>) {
    setSettings(next)
    const enabled = Object.keys(next).filter(tag => next[tag])
    try {
      if (enabled.length) localStorage.setItem(storageKey, JSON.stringify(enabled))
      else localStorage.removeItem(storageKey)
    } catch { /* Keep this preview interactive even when storage is disabled. */ }
  }
  const allCaps = item.features.includes('smcp') && item.features.includes('c2sc')
  const applied = useMemo(() => allCaps && settings.c2sc ? { ...settings, smcp: true } : settings, [allCaps, settings])
  const active = Object.keys(applied).filter(tag => applied[tag]).map(tag => `"${tag}"`)
  const fontFeatureSettings = active.join(', ') || 'normal'
  const { tags: features, labels, article } = useFeatures(item, applied)
  const axis = item.axes.wght
  const regular = axis ? axis.min <= 400 && axis.max >= 400 : weight(item) === 400
  const drive = <>{images?.length ? <div className="fp-gallery">{images.map(picture => <GalleryImage key={picture.path} picture={picture} title={title} />)}</div> : null}<TestDrive cutKey={cutKey} styles={styles} reconnect={reconnect} fontFeatureSettings={fontFeatureSettings} /></>
  if (failed) return <div ref={ref} className="fp-reading">
    {item.file ? 'This font file could not be displayed.' : <>Select your font folder again to load the preferred text style.{reconnect}</>}
    {drive}
  </div>
  return <div ref={ref} className="fp-reading">
    <FeatureBar item={item} family={family} settings={settings} updateSettings={updateSettings}
      features={features} labels={labels} />
    {(!regular || item.slant && item.slant !== 'normal') && <small>Closest available style · {label(item)}</small>}
    {showDisplay && <div className="fp-display-missing">Reconnect your font folder to preview missing weights.{reconnect}</div>}
    <article ref={article} lang="en" style={{ fontFeatureSettings, fontFamily: family, fontStyle: item.slant, visibility: family ? 'visible' : 'hidden' }}>
      {showDisplay && (word ? [false] : [false, true]).map(sentences => display.map(({ item, value, italic }) =>
        <DisplayPair updateWord={updateWord} word={word} key={`${value}-${italic}`} italic={italic} item={item} value={value} settings={active} sentences={sentences} />))}
      {showText && <>
        <header className="fp-headlines"><h2>Morning Edition</h2></header>
        <p>Every morning at 7:15, a little black dog trots into the café with a folded newspaper in his mouth. He waits by the coffee grinder until someone takes it.</p>
        <p>On the 1<span className="fp-super">st</span> of May, the paper came wrapped in a blue ribbon. “It’s his birthday,” said Jill. “He’s been delivering the news for longer than I’ve worked here.” She untied the ribbon and found a note tucked inside the fold. In a child’s careful handwriting it said, “Please read him the sports page. He likes to hear how the Tigers did.”</p>
        {traits(item).has('Cyrillic') && <p lang="ru">Утром пёс вернулся без газеты. В зубах он бережно нёс бумажный пакет. «Неужели нам?» — спросила Юля. Пёс вильнул хвостом и скрылся под столом.</p>}
        <table className="fp-receipt" aria-label="Café receipt">
          <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Price</th><th scope="col">Amount<Separator position="bottom" /></th></tr></thead>
          <tbody>
            <tr><td>Flat white</td><td>2</td><td>4.50</td><td>9.00<Separator position="bottom" /></td></tr>
            <tr><td>Espresso</td><td>1</td><td>2.80</td><td>2.80<Separator position="bottom" /></td></tr>
            <tr><td>Croissant</td><td>3</td><td>3.75</td><td>11.25<Separator position="bottom" /></td></tr>
            <tr><td>H<span className="fp-sub">2</span>O · <span className="fp-fraction">1/2</span> L</td><td>1</td><td>1.95</td><td>1.95<Separator position="bottom" /></td></tr>
          </tbody>
          <tfoot>
            <tr><th scope="row" colSpan={3}>Total</th><td>€25.00</td></tr>
            <tr><td colSpan={4}>
              <span className="fp-caps" style={{ fontFeatureSettings: [...active, '"case"', '"cpsp"'].join(', ') }}>PAID (VISA)</span> · Order Il1–O0 · 08:46
            </td></tr>
          </tfoot>
        </table>
      </>}
    </article>
    {showUI && <CafeSample item={item} styles={styles} family={family} fontFeatureSettings={fontFeatureSettings} />}
    {drive}
  </div>
}

export function GalleryImage({ picture, title }: { picture: GalleryPicture; title: string }) {
  const image = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    if ('url' in picture || !image.current) return
    const src = URL.createObjectURL(picture.file)
    image.current.src = src
    return () => URL.revokeObjectURL(src)
  }, [picture])
  return <img loading="lazy" decoding="async" ref={image} src={'url' in picture ? picture.url : undefined} alt={'file' in picture ? title + ' — ' + picture.file.name : picture.alt || title}
    onError={event => { if ('url' in picture) event.currentTarget.hidden = true }} />
}

export function FamilyDetails({ images, foundry, title, cuts, onToggle, reconnect, tab, onTab }: {
  foundry: string; title: string
  cuts: ReturnType<typeof taggedCuts>
  onToggle: (key: string, selected: Tag[], tag: Tag) => void
  images?: GalleryPicture[]
  reconnect: ReactNode; tab: string; onTab: (tab: string) => void
}) {
  function synopsis(name: string) {
    const description = familyDescription(foundry, name) ?? familyDescription(foundry, title)
    return description && <p className="fp-synopsis">
      {description.text}{' '}<a className="fp-more" href={description.url} target="_blank" rel="noopener noreferrer"
        aria-label={`More about ${name} (opens in a new tab)`}>More</a>
    </p>
  }
  const ordered = cuts
  const labels = cutLabels(title, ordered.map(cut => cut.name))
  const previews = ordered.map(({ name, item, styles, key, selected }, index) => ({
    value: index === 0 ? 'text' : 'cut:' + name,
    label: <>{labels[index]}{selected.length > 0 && <span className="fp-cut-badges">
      {selected.map(tag => <span key={tag} role="img" aria-label={tag} title={tag}>
        <Badge size="xs" label={abbreviations[tag]} />
      </span>)}
    </span>}</>,
    content: <>
      <div className="fp-tags fp-buttons" role="group" aria-label={`Tags for ${name}`}>
        {(['Display', 'Text', 'UI'] as const).map(tag => {
          const pressed = selected.includes(tag)
          return <Button key={tag} label={tag} leadingIcon={<Icon name="tag" variant="stroke" />} size="xs" aria-pressed={pressed}
            variant={pressed ? 'primary' : 'outline'} onClick={() => onToggle(key, selected, tag)} />
        })}
      </div>
      {synopsis(name)}
      <ReadingSample key={key + item.id} cutKey={key} item={item} styles={styles} reconnect={reconnect}
        selected={selected} images={images} title={title} />
      <CharacterGrid item={item} />
    </>,
  }))
  const active = previews.some(preview => preview.value === tab) ? tab : 'text'
  return <div className="fp-details">
    {previews.length === 1 ? <div className="fp-single">{previews[0].content}</div> :
      <Tabs label="Font family" value={active} onValueChange={value => onTab(String(value))} items={previews} />}
  </div>
}
