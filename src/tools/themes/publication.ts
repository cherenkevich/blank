import { PublicationPinRequired } from '../primitives/publication-auth'
import { BUILT_IN_RAMPS } from '../primitives/engine/palette-engine.js'
import { refreshPublishedStyles } from '../primitives/published-styles'
import architecture from './color-roles.json' with { type: 'json' }
import { parseThemes } from './color-roles'
import type { ThemeColors } from './color-roles'

const endpoint = '/api/primitivo/palette?collection=themes'
const legacyStorageKey = 'blank:applied-color-themes'

export function themePalette(published: string[]) {
  const snapshotNames = architecture.primitives
  const fixedColors = snapshotNames.filter(name => /^color\/base\//.test(name))
  // Primitives publishes only its active ramps, in display order.
  if (published.length) return [...published, ...fixedColors]

  const families = ['brand-primary', 'neutral', ...BUILT_IN_RAMPS.filter(ramp => ramp.type === 'system').map(ramp => ramp.name)]
  const defaultRamps = families.flatMap(family => snapshotNames.filter(name => name.startsWith(`color/${family}/`)))
  return [...defaultRamps, ...fixedColors]
}

async function readResponse(response: Response) {
  const value = await response.json()
  if (!response.ok) throw new Error(value?.error ?? 'Could not access saved themes.')
  return parseThemes(value)
}

export async function fetchSharedThemes() {
  const saved = await readResponse(await fetch(endpoint, { cache: 'no-store' }))
  if (!import.meta.env.DEV || saved.revision !== null) return saved

  let legacy
  try {
    legacy = parseThemes(JSON.parse(localStorage.getItem(legacyStorageKey) ?? 'null'))
  } catch {
    return saved
  }
  if (legacy.revision === null) return saved
  try {
    return await publishThemes(legacy.colors, null)
  } catch {
    // Another tab may have migrated the saved draft first.
    return readResponse(await fetch(endpoint, { cache: 'no-store' }))
  }
}

export async function publishThemes(colors: ThemeColors, revision: string | null, pin?: string) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ colors, revision, pin, roleVersion: architecture.roleVersion }),
  })
  if (response.status === 401) throw new PublicationPinRequired()
  const saved = await readResponse(response)
  if (import.meta.env.DEV) {
    try {
      localStorage.removeItem(legacyStorageKey)
    } catch {
      // The workspace already has the published revision.
    }
  }
  refreshPublishedStyles(true)
  return saved
}
