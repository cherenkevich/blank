import { migrateTag } from './tags'
import { filters, type Filter } from './filters'

// Storybook renders the tool inside a same-origin preview iframe.
function viewWindow() {
  try {
    if (window.parent !== window && window.parent.location.origin === location.origin) return window.parent
  } catch {
    // Cross-origin embeds can only update their own URL.
  }
  return window
}

export function readView() {
  const params = new URLSearchParams(viewWindow().location.hash.slice(1))
  const seed = Number(params.get('shuffle')) >>> 0
  const selected = params.get('filters')?.split(',').map(migrateTag)
  return {
    seed,
    examples: params.get('examples') === '1',
    grouped: params.get('view') !== 'az',
    onlyBookmarks: params.get('favorites') === '1',
    query: params.get('q') ?? '',
    selected: filters.filter(filter => selected?.includes(filter)),
  }
}

export function writeView(view: { seed: number; grouped: boolean; onlyBookmarks: boolean; query: string; selected: Filter[] }) {
  const target = viewWindow()
  const url = new URL(target.location.href)
  const params = new URLSearchParams(url.hash.slice(1))
  for (const [key, value] of Object.entries({
    shuffle: view.seed ? String(view.seed) : '',
    view: view.grouped ? '' : 'az',
    favorites: view.onlyBookmarks ? '1' : '',
    q: view.query,
    filters: view.selected.join(','),
  })) {
    if (value) params.set(key, value)
    else params.delete(key)
  }
  url.hash = params.toString()
  if (url.href !== target.location.href) target.history.replaceState(target.history.state, '', url)
}

export function readPage() {
  const params = new URLSearchParams(viewWindow().location.hash.slice(1))
  const tab = params.get('tab')
  return {
    family: params.get('family'),
    foundry: params.get('foundry'),
    tab: tab?.startsWith('cut:') ? tab : 'text',
  }
}

export function watchPage(onChange: () => void) {
  const target = viewWindow()
  target.addEventListener('popstate', onChange)
  return () => target.removeEventListener('popstate', onChange)
}

export function writePage(page: ReturnType<typeof readPage>) {
  const target = viewWindow()
  const url = new URL(target.location.href)
  const params = new URLSearchParams(url.hash.slice(1))
  const push = page.family && !params.has('family')
  for (const [key, value] of Object.entries({ ...page, tab: page.tab === 'text' ? null : page.tab })) {
    if (value) params.set(key, value)
    else params.delete(key)
  }
  url.hash = params.toString()
  const history = target.history
  if (push) history.pushState({ ...history.state, fromFontList: true }, '', url)
  else history.replaceState(history.state, '', url)
}

export function backToList() {
  const { history } = viewWindow()
  if (!history.state?.fromFontList) return false
  history.back()
  return true
}

export function examplesHref(examples: boolean) {
  const url = new URL(viewWindow().location.href)
  const params = new URLSearchParams(url.hash.slice(1))
  if (examples) params.set('examples', '1')
  else params.delete('examples')
  url.hash = params.toString()
  return url.href
}

export function writeExamples(examples: boolean) {
  const target = viewWindow()
  const url = new URL(target.location.href)
  const params = new URLSearchParams(url.hash.slice(1))
  if (examples) params.set('examples', '1')
  else params.delete('examples')
  url.hash = params.toString()
  target.history.replaceState(target.history.state, '', url)
}
