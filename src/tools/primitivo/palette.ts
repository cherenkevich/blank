import { generatePalette } from './engine/palette-engine.js'
import { HARMONIES } from './engine/harmony-engine.js'
import { orderRampsForDisplay, withBrandSyncNames } from './engine/palette-presentation.js'
import { RECIPE_VERSION, restoreRecipeState } from './engine/recipe-state.js'
import { uniqueRampName } from './engine/ramp-naming.js'

type Oklch = { l: number; c: number; h: number }
type Match = { sourceId: string; anchorOklch: Oklch }
export type ColorDefinition = {
  id: string
  name: string
  type: 'brand' | 'brand-derived' | 'system' | 'custom'
  mode: 'auto' | 'manual'
  autoRole?: string
  anchorColor?: string
  anchorOklch?: Oklch
  isUserSeed?: boolean
  ignoredBrandMatch?: Match
  brandMatch?: Match
}

type Shade = Oklch & {
  shade: number
  hex: string
  css: string
  oklch: string
  input?: boolean
  mapped?: boolean
}

export type Ramp = {
  id: string
  name: string
  type: ColorDefinition['type'] | 'neutral'
  anchorColor: string | null
  generatedScale: Shade[]
  brandSyncName?: string
}

export type Recipe = {
  version: number
  brand: string
  harmony: string
  harmonyAngles: Record<string, number>
  neutralTint: number
  customRamps: { id: string; name: string; anchorColor: string }[]
  colorRamps: ColorDefinition[]
  deletedRampIds: string[]
  rampNames: Record<string, string>
  rampOrder: string[]
}

export const storageKey = 'blank:primitivo:recipe-v1'
export const harmonies = HARMONIES

const defaults: Recipe = {
  version: RECIPE_VERSION,
  brand: '#635BFF',
  harmony: 'monochromatic',
  harmonyAngles: Object.fromEntries(Object.entries(harmonies)
    .flatMap(([id, scheme]) => scheme.angle ? [[id, scheme.angle.default]] : [])),
  neutralTint: 3,
  customRamps: [],
  colorRamps: [],
  deletedRampIds: [],
  rampNames: {},
  rampOrder: [],
}

export function loadRecipe(): Recipe {
  try {
    const saved = restoreRecipeState(localStorage.getItem(storageKey), defaults)
    return {
      ...saved,
      colorRamps: saved.colorRamps ?? saved.customRamps.map(ramp => ({
        ...ramp, type: 'custom', mode: 'manual', isUserSeed: true,
      })),
      deletedRampIds: saved.deletedRampIds ?? [],
      rampOrder: saved.rampOrder ?? [],
    }
  } catch {
    return defaults
  }
}

export function calculatePalette(recipe: Recipe) {
  const result = generatePalette({
    ...recipe,
    gamut: 'p3',
    harmonyAngle: recipe.harmonyAngles[recipe.harmony],
  })
  const names: string[] = []
  const named = result.ramps.map(ramp => {
    const name = uniqueRampName(recipe.rampNames[ramp.id] ?? ramp.name, names)
    names.push(name)
    return { ...ramp, name }
  })
  const ramps: Ramp[] = orderRampsForDisplay(withBrandSyncNames(named), recipe.rampOrder)
  return { ramps, definitions: result.colorDefinitions }
}

export function compactDefinition({
  id, name, type, mode, autoRole, anchorColor, anchorOklch, isUserSeed, ignoredBrandMatch,
}: ColorDefinition): ColorDefinition {
  return {
    id, name, type, mode, autoRole, isUserSeed, ignoredBrandMatch,
    ...(mode === 'manual' ? { anchorColor, anchorOklch } : {}),
  }
}

export function swatchTextColor(hex: string) {
  const [red, green, blue] = [1, 3, 5].map(index => {
    const channel = Number.parseInt(hex.slice(index, index + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue
  return luminance >= 0.179 ? '#000' : '#fff'
}
