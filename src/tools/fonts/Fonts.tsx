import '../primitives/Primitives.css'
import { orderCuts } from './cutOrder'
import { FontActions } from './FontActions'
import { useChipScroll } from './useChipScroll'
import { createPortal } from 'react-dom'
import { tags, readTags, readCutTags, taggedCuts, migrateStoredTags, saveTags, type FamilyTags, type Tag } from './tags'
import { shuffleRanks, nextShuffle } from './shuffle'
import { foundryLink } from './FoundryLink'
import { resolveFoundry } from './catalog'
import { useBookmarks } from './bookmarks'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type ReactElement, type ChangeEvent, type MouseEvent } from 'react'
import { ToastViewport } from '../../components/Toast/Toast'
import { showToast } from '../../components/Toast/notifications'
import { Badge } from '../../components/Badge/Badge'
import { Button } from '../../components/Button/Button'
import { FeaturedIcon } from '../../components/FeaturedIcon/FeaturedIcon'
import { ListItem } from '../../components/ListItem/ListItem'
import { Spinner } from '../../components/Spinner/Spinner'
import { Subheading } from '../../components/Subheading/Subheading'
import { Bookmark } from '../../components/Bookmark/Bookmark'
import { Icon } from '../../components/Icon/Icon'
import { MenuRoot, MenuTrigger, MenuPopup, MenuItem } from '../../components/Menu/Menu'
import { Input } from '../../components/Input/Input'
import { type Entry, library, previewCuts } from './model'
import { restoreIndex, saveIndex, savePreviews } from './cache'
import { filters, traits, type Filter } from './filters'
import { backToList, readPage, readView, watchPage, writePage, writeView, writeExamples, examplesHref } from './viewUrl'
import { indexFiles } from './import'
import { galleries, pictures, type Picture, type GalleryPicture } from './gallery'
import { FamilyDetails, GalleryImage } from './FamilyDetails'
import './Fonts.css'

function animateEntrance(content: Element | null | undefined, transform: string) {
  if (!content || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const animation = content.animate([
    { transform, opacity: 0.85 },
    { transform: 'none', opacity: 1 },
  ], { duration: 190, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' })
  return () => animation.cancel()
}

type Selection = { item?: Entry; select: (item: Entry, direction?: 1 | -1) => void }

const enableAlphabeticalView = false
const enableShuffle = false

type Family = ReturnType<typeof library>[number][number]

function bookmarkKeys(family: Family) {
  return [family.title, ...family.names, ...family.originals].map(name =>
    JSON.stringify([family.foundry.id, name.toLowerCase()]))
}

function Navigation({ controls, groups, previews, item, select, added, familyTags, gallery, examples, bookmarks, changeBookmark }:
  Selection & ReturnType<typeof useBookmarks> & { controls: HTMLDivElement | null; groups: Family[][]; previews: ReadonlyMap<Family, ReturnType<typeof taggedCuts>>; added: Set<string>; familyTags: FamilyTags; gallery: ReadonlyMap<Family, GalleryPicture[]>; examples: boolean }) {
  const [initial] = useState(readView)
  const [selected, setSelected] = useState(initial.selected)
  const byFont = useMemo(() => {
    const result = new Map<Entry, Set<Filter>>()
    for (const group of groups) {
      for (const family of group) {
        for (const font of family.styles) result.set(font, traits(font))
      }
    }
    return result
  }, [groups])
  const [onlyBookmarks, filterBookmarks] = useState(initial.onlyBookmarks)
  const [grouped, setGrouped] = useState(!enableAlphabeticalView || initial.grouped)
  const [seed, setSeed] = useState(enableShuffle ? initial.seed : 0)
  const previousSeed = useRef(initial.seed)
  const ranks = useMemo(() => seed ? shuffleRanks(groups, seed) : null, [groups, seed])
  const showGroups = grouped && !seed
  const [query, search] = useState(initial.query)
  const feed = useMemo(() => {
    const entries = groups.flat().flatMap(family => (gallery.get(family) ?? []).map(picture => ({ family, picture })))
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[entries[i], entries[j]] = [entries[j], entries[i]]
    }
    return entries
  }, [groups, gallery])
  useEffect(() => {
    writeView({ seed, grouped, onlyBookmarks, query, selected })
  }, [seed, grouped, onlyBookmarks, query, selected])
  const filtered = Boolean(query || onlyBookmarks || selected.length)
  const filterBar = useChipScroll(filtered)
  const term = query.trim().toLowerCase()
  const required = tags.filter(tag => selected.includes(tag))
  const technical = selected.filter(filter => filter !== 'Untagged' && filter !== 'Examples' && !tags.some(tag => tag === filter))
  const available = new Set<Filter>()
  type Row = { family: typeof groups[number][number]; aliases: string[]; checked: boolean; missing?: Filter }
  const close: Row[] = []
  const matches = groups.map(group => group.flatMap<Row>(family => {
    const foundry = family.foundry
    const names = [family.title, ...family.names, ...family.originals]
    if (term && ![foundry.name, ...foundry.aliases, ...family.sources].some(source =>
      names.some(name => (source + ' ' + name).toLowerCase().includes(term)))) return []
    const aliases = bookmarkKeys(family)
    const checked = aliases.some(alias => bookmarks.has(alias))
    if (onlyBookmarks && !checked) return []
    if (selected.includes('Examples') && !gallery.has(family)) return []
    const personal = familyTags[aliases[0]] ?? []
    if (selected.includes('Untagged') && personal.length) return []
    if (required.some(tag => !personal.includes(tag))) return []
    let matchesFamily = false
    let missing: Filter | undefined
    for (const font of family.styles) {
      const tags = byFont.get(font)
      if (!tags) continue
      const absent = technical.filter(filter => !tags.has(filter))
      if (absent.length) {
        if (selected.length > 1 && absent.length === 1) missing ??= absent[0]
        continue
      }
      matchesFamily = true
      for (const tag of tags) available.add(tag)
    }
    if (matchesFamily) {
      if (gallery.has(family)) available.add('Examples')
      if (!personal.length) available.add('Untagged')
      personal.forEach(tag => available.add(tag))
    }
    if (!matchesFamily && missing) close.push({ family, aliases, checked, missing })
    return matchesFamily ? [{ family, aliases, checked }] : []
  })).filter(group => group.length)
  const count = matches.reduce((total, group) => total + group.filter(row => !examples || gallery.has(row.family)).length, 0)
  const compare = (a: Row, b: Row) => ranks
    ? ranks.get(a.family)! - ranks.get(b.family)!
    : a.family.title.localeCompare(b.family.title)
  const exact = showGroups || !count ? matches : [matches.flat().sort(compare)]
  function toggleShuffle() {
    if (seed) {
      setSeed(0)
      return
    }
    const candidates = count > 1 ? matches.flat() : close
    const next = nextShuffle(groups, candidates.map(row => row.family), previousSeed.current)
    previousSeed.current = next
    setSeed(next)
  }
  const sections = exact.map(rows => ({ rows, heading: showGroups ? rows[0].family.foundry.name : undefined, near: false }))
  if (close.length) sections.push({ rows: close.sort(compare), heading: 'Close matches', near: true })
  const matchingFamilies = new Set(matches.flat().map(row => row.family))
  const visibleFeed = examples ? feed.filter(entry => matchingFamilies.has(entry.family)) : []
  const order = item ? sections.flatMap(section => section.rows.map(row => row.family.styles[0])) : []
  const current = item ? order.indexOf(item) : -1
  return <>
    {controls && current >= 0 && order.length > 1 && createPortal(
      <div className="fp-family-controls">
        <Button variant="floating" aria-label="Previous font" icon={<Icon name="arrow-up" variant="stroke" />}
          onClick={() => select(order[(current + order.length - 1) % order.length], -1)} />
        <Button variant="floating" aria-label="Next font" icon={<Icon name="arrow-down" variant="stroke" />}
          onClick={() => select(order[(current + 1) % order.length], 1)} />
      </div>, controls
    )}
    <div className="fp-search">
      <Input autoCorrect="off" autoCapitalize="none" spellCheck={false} autoComplete="off"
        suffix={number(count)}
        leadingIcon={<Bookmark icon="heart" aria-label="Show bookmarked families only" checked={onlyBookmarks}
          onChange={event => filterBookmarks(event.currentTarget.checked)} />}
        aria-label="Search families and foundries" placeholder="Family or foundry" value={query} onChange={event => search(event.target.value)} />
      {enableShuffle && <Button aria-label="Shuffle" aria-pressed={!!seed} variant={seed ? 'primary' : 'secondary'}
        icon={<Icon name="shuffle" variant="stroke" />} onClick={toggleShuffle} />}
      {enableAlphabeticalView && <MenuRoot>
        <MenuTrigger render={<Button variant="secondary" aria-label="Library view" icon={<Icon name="sort-arrow-up-down" variant="stroke" />} />} />
        <MenuPopup align="end" positionMethod="fixed">
          <MenuItem label="Group by foundry" icon={grouped ? 'checkmark-1' : undefined} onClick={() => setGrouped(true)} />
          <MenuItem label="Alphabetical" icon={!grouped ? 'checkmark-1' : undefined} onClick={() => setGrouped(false)} />
        </MenuPopup>
      </MenuRoot>}
    </div>
    <div {...filterBar} className="fp-filters" role="group" aria-label="Font filters">
      <Button className="fp-reset" aria-hidden={!filtered} tabIndex={filtered ? 0 : -1} size="xs" variant="secondary" aria-label="Reset filters"
        icon={<Icon name="cross-medium" variant="stroke" />}
        onClick={() => {
          search('')
          filterBookmarks(false)
          setSelected([])
        }} />
      {filters.map(filter => {
        const pressed = selected.includes(filter)
        return <Button key={filter} label={filter} size="xs" aria-pressed={pressed}
          disabled={!pressed && !available.has(filter)}
          variant={pressed ? 'primary' : 'outline'}
          onClick={() => setSelected(pressed ? selected.filter(value => value !== filter) : [...selected, filter])} />
      })}
    </div>
    {examples ? <div className="fp-examples" aria-label="Font examples">
      {visibleFeed.length ? visibleFeed.map(({ family, picture }) => <button type="button" className="fp-example" key={family.foundry.id + family.title + picture.path} onClick={() => select(family.styles[0])}>
        <GalleryImage picture={picture} title={family.title} />
        <span>{family.title} · {family.foundry.name}</span>
      </button>) : <div className="fp-no-results">No matching examples</div>}
    </div> : <nav aria-label="Font library" data-grouped={showGroups}>
      {!matches.length && <div className="fp-no-results">
        {close.length ? 'No exact matches' : onlyBookmarks && !term && !selected.length ? 'No bookmarked families' : 'No matching families'}
      </div>}
      {sections.map(({ rows, heading, near }) => <section key={near ? 'close' : 'exact-' + heading}>
        {heading && <Subheading action={near ? undefined : foundryLink(rows[0].family.foundry)}>{heading}</Subheading>}
        {rows.map(({ family, aliases, checked, missing }, index) => {
          const { title, styles } = family
          const foundry = family.foundry.name
          const key = aliases[0]
          const details = [...(familyTags[key] ?? []), gallery.has(family) && 'Examples', missing && `Missing ${missing}`].filter(Boolean).join(' · ')
          const active = item && styles.includes(item)
          return <ListItem key={key} primary={title} end={{ secondary: number(previews.get(family)!.length) }}
            secondary={showGroups ? details || undefined : <>
              <span className="fp-foundry">{foundry.split(',', 1)[0].trim()}</span>
              {details && <span> · {details}</span>}
            </>}
            lead={<Bookmark icon="heart" aria-label={`Bookmark ${title} by ${foundry}`} checked={checked}
              onChange={event => changeBookmark(key, aliases, event.currentTarget.checked)} />}
            trail={styles.some(style => added.has(style.id)) ? <Badge size="s" label="New" /> : undefined}
            separator={index < rows.length - 1}
            className={active ? 'fp-family fp-current' : 'fp-family'}
            action={{ onClick: () => select(styles[0]) }} />
        })}
      </section>)}
    </nav>}
  </>
}

const number = new Intl.NumberFormat('en-US').format

export function Fonts({ heading }: { heading: (title: string | ReactElement, description?: ReactNode, action?: ReactNode, onBack?: () => void) => ReactNode }) {
  const [examples, setExamples] = useState(() => readView().examples)
  const [added, setAdded] = useState(new Set<string>())
  const [duplicates, setDuplicates] = useState(0)
  const [skipped, setSkipped] = useState(0)
  const preview = useRef<HTMLElement>(null)
  const [controls, setControls] = useState<HTMLDivElement | null>(null)
  const folder = useRef<HTMLInputElement>(null)
  const files = useRef<HTMLInputElement>(null)
  const [images, setImages] = useState<Picture[]>([])
  const [items, update] = useState<Entry[]>([])
  const [page, setPage] = useState(readPage)
  useEffect(() => watchPage(() => {
    const next = readPage()
    // Storybook can push a second entry for the same story on reload.
    if (next.family && next.family === page.family && next.foundry === page.foundry && backToList()) return
    setPage(next)
  }), [page.family, page.foundry])
  function navigate(next: typeof page) {
    writePage(next)
    setPage(next)
  }
  function returnToList() {
    if (!backToList()) navigate({ family: null, foundry: null, tab: 'text' })
  }
  const picker = useRef<AbortController | null>(null)
  const [waiting, setWaiting] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, report] = useState('')
  const task = useRef<AbortController | null>(null)
  const [restoring, setRestoring] = useState(true)
  useEffect(() => {
    let active = true
    restoreIndex().then(index => {
      if (!active || !index) return
      update(index.items)
      setImages(index.images ?? [])
      setDuplicates(index.duplicates)
      setSkipped(index.skipped)
      setAdded(new Set(index.added))
    }).catch(() => {
      if (active) report('Saved index unavailable. Open your fonts again.')
    }).finally(() => { if (active) setRestoring(false) })
    return () => {
      active = false
      picker.current?.abort()
      task.current?.abort()
    }
  }, [])
  const groups = useMemo(() => library(items), [items])
  const gallery = useMemo(() => galleries(groups, images), [groups, images])
  const families = groups.flat()
  const foundryId = page.foundry && resolveFoundry(page.foundry, page.family ?? '').id
  const family = families.find(group => group.foundry.id === foundryId &&
    (group.title === page.family || group.names.includes(page.family ?? '')))
  const item = family?.styles[0]
  useEffect(migrateStoredTags, [])
  const [legacyTags] = useState(readTags)
  const [overrides, setOverrides] = useState(readCutTags)
  const cutsByFamily = useMemo(() => new Map(groups.flat().map(group =>
    [group, previewCuts(group.styles)] as const)), [groups])
  const { familyTags, previews } = useMemo(() => {
    const familyTags: FamilyTags = {}
    const previews = new Map<Family, ReturnType<typeof taggedCuts>>()
    for (const [group, cuts] of cutsByFamily) {
      const key = bookmarkKeys(group)[0]
      const variants = taggedCuts(group.foundry.id, cuts, legacyTags[key], overrides)
      previews.set(group, variants)
      familyTags[key] = tags.filter(tag => variants.some(cut => cut.selected.includes(tag)))
    }
    return { familyTags, previews }
  }, [cutsByFamily, legacyTags, overrides])
  const cuts = family && orderCuts(family.title, previews.get(family)!)
  const activeCut = cuts?.find((cut, index) => index > 0 && 'cut:' + cut.name === page.tab) ?? cuts?.[0]
  const favorites = useBookmarks()
  const keys = family ? bookmarkKeys(family) : []
  const liked = keys.some(key => favorites.bookmarks.has(key))
  function storeTags(next: FamilyTags) {
    setOverrides(next)
    try {
      saveTags(next)
    } catch {
      showToast({ title: 'Tag changes are available in this tab only.' })
    }
  }
  function toggleTag(tagKey: string, selectedTags: Tag[], tag: Tag) {
    // An empty array records a deliberate removal, including for suggested tags.
    const updated = tags.filter(value => value === tag ? !selectedTags.includes(value) : selectedTags.includes(value))
    storeTags({ ...overrides, [tagKey]: updated })
  }
  const directory = 'webkitdirectory' in document.createElement('input')
  function openPicker() {
    const input = directory ? folder.current : files.current
    if (!input || busy || picker.current) return
    const controller = new AbortController()
    picker.current = controller
    const { signal } = controller
    const delay = window.setTimeout(() => setWaiting(true), 500)
    function finish() {
      controller.abort()
      picker.current = null
      setWaiting(false)
    }
    signal.addEventListener('abort', () => window.clearTimeout(delay))
    input.addEventListener('cancel', finish, { signal })
    input.addEventListener('change', finish, { signal })
    // Recover on the next interaction if the picker closed without firing cancel.
    document.addEventListener('pointerdown', finish, { signal, capture: true })
    document.addEventListener('keydown', finish, { signal, capture: true })
    input.click()
  }

  async function add(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const selection = input.files
    if (!selection?.length || busy) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    preview.current?.scrollTo({ top: 0, behavior: 'instant' })
    setBusy(true)
    report('Indexing…')
    task.current = new AbortController()
    const { signal } = task.current
    try {
      // Let the browser paint the spinner before walking a large folder.
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      if (signal.aborted) return
      const selected = Array.from(selection)
      input.value = ''
      const previous = new Map(items.map(item => [item.id, item]))
      const result = await indexFiles(selected, previous, signal, (current, total) => {
        report('Indexing ' + number(current) + ' / ' + number(total))
      })
      if (signal.aborted) return
      if (!result.imported.length && !result.duplicates) {
        report(result.skipped ? number(result.skipped) + ' unreadable' : 'No supported font files found.')
        return
      }
      const rescan = input === folder.current
      const next = rescan ? new Map<string, Entry>() : new Map(previous)
      const fresh = new Set<string>()
      let repeated = result.duplicates
      for (const font of result.imported) {
        if (previous.size && !previous.has(font.id)) fresh.add(font.id)
        if (!rescan && previous.get(font.id)?.file) repeated++
        next.set(font.id, font)
      }
      const entries = [...next.values()]
      const duplicateCount = repeated + (rescan ? 0 : duplicates)
      const unreadable = result.skipped + (rescan ? 0 : skipped)
      const nextImages = rescan ? pictures(selected) : images
      let saved = true
      let cached = false
      try {
        await saveIndex(entries, duplicateCount, unreadable, fresh, nextImages)
      } catch {
        saved = false
      }
      if (signal.aborted) return
      if (saved && !signal.aborted) {
        cached = await savePreviews(entries, signal, (done, total) =>
          report('Saving previews ' + number(done) + ' / ' + number(total))).catch(() => false)
      }
      if (signal.aborted) return
      setImages(nextImages)
      update(entries)
      setAdded(fresh)
      setDuplicates(duplicateCount)
      setSkipped(unreadable)
      report(saved ? cached ? '' : 'Some previews could not be saved. Reconnect the files if needed.' : 'Could not save the index. Changes are available in this tab only.')
      showToast({ title: previous.size
        ? (rescan ? 'Rescan complete' : 'Import complete') + ' · ' + number(fresh.size) + (fresh.size === 1 ? ' new file' : ' new files')
        : 'Import complete' })
    } catch {
      report('Import failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  const sidebar = useRef<HTMLElement>(null)
  const animateView = useRef(false)
  function switchView(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    animateView.current = event.detail > 0
    writeExamples(!examples)
    setExamples(!examples)
  }
  useLayoutEffect(() => {
    if (!animateView.current) return
    animateView.current = false
    const content = sidebar.current?.querySelector(examples ? ':scope > .fp-examples' : ':scope > nav')
    return animateEntrance(content, `translateX(${examples ? 8 : -8}px)`)
  }, [examples])

  const position = useRef<{ page: number; list: number; initial: Entry; target?: Element | null } | null>(null)
  useLayoutEffect(() => {
    if (!position.current) return
    if (item) {
      position.current.target = item === position.current.initial ? null : sidebar.current?.querySelector('.fp-current')
      return
    }
    const { page, list, target } = position.current
    position.current = null
    if (target?.isConnected) {
      // Wait until the browser has restored the history entry’s scroll position.
      requestAnimationFrame(() => target.scrollIntoView({ block: 'center', behavior: 'instant' }))
      return
    }
    sidebar.current?.scrollTo({ top: list, behavior: 'instant' })
    window.scrollTo({ top: page, behavior: 'instant' })
  }, [item])

  const entranceDirection = useRef<1 | -1 | null>(null)
  useLayoutEffect(() => {
    const direction = entranceDirection.current
    entranceDirection.current = null
    if (item && direction) return animateEntrance(preview.current, `translateY(${direction * 12}px)`)
  }, [item])

  function openFromList(next: Entry, direction: 1 | -1 = 1) {
    entranceDirection.current = next === item ? null : direction
    if (!item) position.current = { initial: next, page: window.scrollY, list: sidebar.current?.scrollTop ?? 0 }

    preview.current?.scrollTo(0,0)
    const selected = families.find(group => group.styles[0] === next)!
    navigate({ family: selected.title, foundry: selected.foundry.name, tab: 'text' })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  if (restoring) return null
  const showLibrary = !!items.length && !busy
  const pickerProps = { loading: waiting, disabled: waiting, onClick: openPicker }
  const open = directory && showLibrary
    ? <Button {...pickerProps} variant="secondary" aria-label="Rescan" title="Rescan"
        icon={<Icon name="arrows-repeat-circle" variant="stroke" />} />
    : <Button {...pickerProps} variant="primary" label={directory ? 'Open folder' : 'Add files'} />
  return <>
    {showLibrary && item && family
      ? heading(family.title, `By ${family.foundry.name}`,
        <Button className="fp-favorite" aria-label="Favorite family" aria-pressed={liked} variant="secondary"
          icon={<Icon name="heart" variant={liked ? 'fill' : 'stroke'} />}
          onClick={() => favorites.changeBookmark(keys[0], keys, !liked)} />, returnToList)
      : heading(showLibrary ? <span className="fp-view-title">
        {examples ? <><a href={examplesHref(false)} onClick={switchView}>Fonts</a>{' '}and examples</>
          : <>Fonts and{' '}<a href={examplesHref(true)} onClick={switchView}>examples</a></>}
      </span> : 'Fonts', undefined, showLibrary ? open : undefined)}
    <ToastViewport position="bottom-center" />
    <div className="fp" data-selected={showLibrary && !!item} data-empty={!showLibrary}>
      <input hidden type="file" multiple ref={folder} {...{ webkitdirectory: '' }} onChange={add} />
      <input hidden type="file" multiple ref={files} onChange={add} />
      {!!items.length && <aside ref={sidebar} hidden={busy}>
        {!busy && status && <div role="status">{status}</div>}
        <Navigation examples={examples} gallery={gallery} controls={controls} {...favorites} previews={previews} familyTags={familyTags} added={added} groups={groups} item={item} select={openFromList} />
      </aside>}
      <main ref={preview}>
        {busy ? (
          <div className="fp-empty fp-indexing" aria-live="polite">
            <span className="blank-featured-icon" data-size="80" aria-hidden="true">
              <Spinner size="l" decorative />
            </span>
            <div>
              <h3>{status}</h3>
              <small>Checking font files and grouping families.</small>
            </div>
          </div>
        ) : showLibrary && item && family ? (
          <FamilyDetails images={gallery.get(family)} key={item.id} reconnect={open}
            foundry={family.foundry.id} title={family.title} cuts={cuts!} onToggle={toggleTag}
            tab={page.tab} onTab={tab => navigate({ ...page, tab })} />
        ) : showLibrary ? <div className="fp-empty"><h3>Select a family</h3></div> :
          <div className="fp-empty">
            <FeaturedIcon name="folder-1" size={80} />
            <div>
              <h3>{directory ? 'Open your font folder' : 'Select your font files'}</h3>
              <small>OTF, TTF, WOFF and WOFF2</small>
              <small>The index and font files for previews stay in this browser.</small>
            </div>
            {open}
            {status && <div role="status">{status}</div>}
          </div>}
      </main>
    </div>
    {showLibrary && item && activeCut && <div className="fp-footer">
      <div ref={setControls} />
      <FontActions key={activeCut.key} cut={activeCut} />
    </div>}
  </>
}
