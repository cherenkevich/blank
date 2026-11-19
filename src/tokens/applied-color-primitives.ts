import { isColorPrimitivePalette } from './color-primitive-palette'
import type { ColorPrimitivePalette } from './color-primitive-palette'

const endpoint = '/api/primitivo/palette'
const storageKey = 'blank:applied-color-primitives'
let stylesheet: HTMLStyleElement | undefined

export type SharedPalette = {
  revision: string
  recipe: object
  palette: ColorPrimitivePalette
}

function renderPalette(palette: ColorPrimitivePalette) {
  stylesheet ??= document.head.appendChild(document.createElement('style'))
  const declarations = Object.entries(palette).map(([name, hex]) => `--blank-${name.replaceAll('/', '-')}: ${hex};`)
  stylesheet.textContent = `:root { ${declarations.join(' ')} }`
}

async function readResponse(response: Response): Promise<SharedPalette | null> {
  const value = await response.json()
  if (!response.ok) throw new Error(value?.error ?? 'Could not access the shared palette.')
  if (value === null) return null
  if (typeof value.revision !== 'string' || !value.recipe || !isColorPrimitivePalette(value.palette)) {
    throw new Error('Invalid shared palette.')
  }
  return value
}

export async function fetchSharedPalette() {
  return readResponse(await fetch(endpoint, { cache: 'no-store' }))
}

export async function publishColorPrimitives(recipe: object, palette: ColorPrimitivePalette, revision: string | null) {
  const result = await readResponse(await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipe, palette, revision }),
  }))
  if (!result) throw new Error('The shared palette was not saved.')
  renderPalette(result.palette)
  return result
}

export function loadAppliedColorPrimitives() {
  if (import.meta.env.DEV) return
  let revision: string | null | undefined
  async function refresh() {
    try {
      const shared = await fetchSharedPalette()
      if (shared) {
        if (shared.revision !== revision) renderPalette(shared.palette)
        revision = shared.revision
      } else if (revision === undefined) {
        // Keep the original browser palette until the first shared publication.
        const local: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
        if (isColorPrimitivePalette(local)) renderPalette(local)
        revision = null
      }
    } catch {
      // Keep the last rendered palette during a temporary connection failure.
    }
  }

  void refresh()
  window.addEventListener('focus', refresh)
  window.setInterval(() => {
    if (!document.hidden) void refresh()
  }, 30_000)
}
