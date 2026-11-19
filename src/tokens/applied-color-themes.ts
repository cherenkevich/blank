import { BUILT_IN_RAMPS } from '../tools/primitivo/engine/palette-engine.js'
import snapshot from './figma.variables.json'
import { cssName } from './css-name.mjs'

export const themes = snapshot.collections.find(collection => collection.name === 'Themes')!
const primitives = snapshot.collections.find(collection => collection.name === 'Primitives')!
const primitiveColors = primitives.variables.filter(variable => variable.type === 'COLOR')
const namesById = new Map(primitives.variables.map(variable => [variable.id, variable.name]))
const themeColors = themes.variables.filter(variable => variable.type === 'COLOR')
const endpoint = '/api/primitivo/palette?collection=themes'
const storageKey = 'blank:applied-color-themes'

export type ThemeColor = { primitive: string; opacity: number | null }
export type ThemeColors = Record<string, Record<string, ThemeColor>>
type SharedThemes = { revision: string | null; colors: ThemeColors }
type Alias = { type: string; id: string }
type ColorValue = Alias | { color: Alias; opacity: number | Alias }
const empty: SharedThemes = { revision: null, colors: {} }

export function defaultThemeColor(token: string, mode: string): ThemeColor {
  const variable = themeColors.find(variable => variable.name === token)!
  const value = (variable.valuesByMode as Record<string, ColorValue>)[mode]
  const alias = 'color' in value ? value.color : value
  return {
    primitive: namesById.get(alias.id)!,
    opacity: token === 'color/border/separator' ? 80
      : 'opacity' in value
        ? typeof value.opacity === 'number' ? value.opacity : Number(namesById.get(value.opacity.id)?.split('/').at(-1))
        : null,
  }
}

export function themeColorCss(color: ThemeColor, fallback?: ThemeColor): string {
  const opaque = color.opacity === null || color.opacity === 100
  const fallbackValue = fallback && themeColorCss(opaque ? fallback : { ...fallback, opacity: null })
  const name = cssName({ name: color.primitive })
  const base = fallbackValue ? `var(${name}, ${fallbackValue})` : `var(${name})`
  return opaque ? base : `color-mix(in srgb, ${base} ${color.opacity}%, transparent)`
}

export function themePreviewStyles(modeId: string, colors: ThemeColors) {
  return Object.fromEntries(themeColors.map(({ name }) => {
    const baseline = defaultThemeColor(name, modeId)
    const color = colors[modeId]?.[name]
    return [cssName({ name }), color ? themeColorCss(color, baseline) : themeColorCss(baseline)]
  }))
}

export function themePalette(published: string[]) {
  const snapshotNames = primitiveColors.map(variable => variable.name)
  const baseColors = snapshotNames.filter(name => name.startsWith('color/base/'))
  // Primitives publishes only its active ramps, in display order.
  if (published.length) return [...published, ...baseColors]

  const families = ['brand-primary', 'neutral', ...BUILT_IN_RAMPS.filter(ramp => ramp.type === 'system').map(ramp => ramp.name)]
  const defaultRamps = families.flatMap(family => snapshotNames.filter(name => name.startsWith(`color/${family}/`)))
  return [...defaultRamps, ...baseColors]
}

function parseThemes(value: unknown): SharedThemes {
  if (value === null) return empty
  if (!value || typeof value !== 'object' || !('revision' in value) || typeof value.revision !== 'string'
    || !('colors' in value) || !value.colors || typeof value.colors !== 'object') {
    throw new Error('Invalid saved themes.')
  }
  const colors: ThemeColors = {}
  for (const { modeId } of themes.modes) {
    const mode = (value.colors as ThemeColors)[modeId]
    if (!mode) continue
    for (const { name } of themeColors) {
      const color = mode[name]
      if (color && typeof color.primitive === 'string'
        && /^color\/(?:base\/(?:black|white)|[a-z0-9]+(?:-[a-z0-9]+)*\/(?:50|[1-9]00|950))$/.test(color.primitive)
        && (color.opacity === null || (Number.isInteger(color.opacity) && color.opacity >= 0 && color.opacity <= 100))) {
        (colors[modeId] ??= {})[name] = color
      }
    }
  }
  return { revision: value.revision, colors }
}

let stylesheet: HTMLStyleElement | undefined
let appliedRevision: string | null | undefined
let lastRequest = 0

function applyThemes({ colors, revision }: SharedThemes) {
  appliedRevision = revision
  stylesheet ??= document.head.appendChild(document.createElement('style'))
  stylesheet.textContent = themes.modes.map(({ name, modeId }) => {
    const theme = name.toLowerCase()
    const selector = modeId === themes.defaultModeId
      ? `:root:not([data-theme]), [data-theme="${theme}"]` : `[data-theme="${theme}"]`
    // Fall back to the snapshot if a published primitive has since been removed.
    const rules = Object.entries(colors[modeId] ?? {}).map(([token, color]) =>
      `${cssName({ name: token })}: ${themeColorCss(color, defaultThemeColor(token, modeId))};`,
    )
    return `${selector} { ${rules.join(' ')} }`
  }).join('\n')
}

async function readResponse(response: Response) {
  const value = await response.json()
  if (!response.ok) throw new Error(value?.error ?? 'Could not access saved themes.')
  return parseThemes(value)
}

export async function fetchSharedThemes() {
  return import.meta.env.DEV
    ? parseThemes(JSON.parse(localStorage.getItem(storageKey) ?? 'null'))
    : readResponse(await fetch(endpoint, { cache: 'no-store' }))
}

export async function publishThemes(colors: ThemeColors, revision: string | null) {
  let next: SharedThemes
  if (import.meta.env.DEV) {
    if ((await fetchSharedThemes()).revision !== revision) throw new Error('Themes changed in another tab. Reset to load the latest version.')
    next = { revision: crypto.randomUUID(), colors }
    localStorage.setItem(storageKey, JSON.stringify(next))
  } else {
    next = await readResponse(await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ colors, revision }),
    }))
  }
  lastRequest++
  applyThemes(next)
  return next
}

export function loadAppliedColorThemes() {
  async function refresh() {
    const current = ++lastRequest
    try {
      const saved = await fetchSharedThemes()
      if (current !== lastRequest || saved.revision === appliedRevision) return
      applyThemes(saved)
    } catch {
      // Keep the last rendered themes during a temporary connection failure.
    }
  }
  void refresh()
  window.addEventListener('focus', refresh)
  if (import.meta.env.DEV) {
    window.addEventListener('storage', event => {
      if (event.key === storageKey || event.key === null) void refresh()
    })
  } else {
    window.setInterval(() => {
      if (!document.hidden) void refresh()
    }, 30_000)
  }
}
