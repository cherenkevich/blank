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
  if (typeof value.revision !== 'string' || !value.recipe || !isColorPrimitivePalette(value.palette)) {
    throw new Error('Invalid shared palette.')
  }
  return value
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
