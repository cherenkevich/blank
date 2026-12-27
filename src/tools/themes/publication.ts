import { PublicationPinRequired } from '../primitives/publication-auth'
import { BUILT_IN_RAMPS } from '../primitives/engine/palette-engine.js'
import { refreshPublishedStyles } from '../primitives/published-styles'
import css from '../../tokens/primitives.css?raw'
import { primitiveNames, roleVersion } from '../token-css'
import { parseThemes } from './color-roles'
import type { ThemeColors } from './color-roles'

const endpoint = '/api/primitivo/palette?collection=themes'
const snapshotNames = primitiveNames(css)

export function themePalette(published: string[]) {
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
  return readResponse(await fetch(endpoint, { cache: 'no-store' }))
}

export async function publishThemes(colors: ThemeColors, revision: string | null, pin?: string) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ colors, revision, pin, roleVersion }),
  })
  if (response.status === 401) throw new PublicationPinRequired()
  const saved = await readResponse(response)
  refreshPublishedStyles(true)
  return saved
}
