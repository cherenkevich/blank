import { oklchToHex } from './engine/palette-engine.js'
import { PublicationPinRequired } from './publication-auth'
import { refreshPublishedStyles } from './published-styles'
import { isColorPrimitivePalette } from './color-primitive-palette'
import type { ColorPrimitivePalette } from './color-primitive-palette'

const endpoint = '/api/primitivo/palette'

export type SharedPalette = {
  revision: string
  recipe: object
  palette: ColorPrimitivePalette
}

async function readResponse(response: Response): Promise<SharedPalette | null> {
  const value = await response.json()
  if (!response.ok) throw new Error(value?.error ?? 'Could not access the shared palette.')
  if (value === null) return null
  const ramps = new Map<string, ColorPrimitivePalette>()
  for (const [, family, shade, l, c, h] of value.css.matchAll(
    /--blank-color-([a-z0-9-]+)-(\d+): oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\);/g,
  )) {
    const ramp = ramps.get(family) ?? {}
    ramp[`color/${family}/${shade}`] = oklchToHex({ l: Number(l) / 100, c: Number(c), h: Number(h) })
    ramps.set(family, ramp)
  }
  const palette: ColorPrimitivePalette = {}
  for (const name of value.activeRamps) {
    if (!ramps.has(name)) throw new Error('Missing published scale.')
    Object.assign(palette, ramps.get(name))
  }
  if (typeof value.revision !== 'string' || !value.recipe || !isColorPrimitivePalette(palette)) {
    throw new Error('Invalid shared palette.')
  }
  return { revision: value.revision, recipe: value.recipe, palette }
}

export async function fetchSharedPalette() {
  return readResponse(await fetch(endpoint, { cache: 'no-store' }))
}

export async function publishColorPrimitives(recipe: object, palette: ColorPrimitivePalette, revision: string | null, pin?: string) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipe, palette, revision, pin }),
  })
  if (response.status === 401) throw new PublicationPinRequired()
  const result = await readResponse(response)
  if (!result) throw new Error('The shared palette was not saved.')
  refreshPublishedStyles(true)
  return result
}
