import type { ColorDefinition, Ramp, Recipe } from '../palette'

export const SHADE_STEPS: readonly number[]
export function generatePalette(options: Pick<Recipe, 'brand' | 'neutralTint' | 'harmony' | 'colorRamps' | 'deletedRampIds'> & {
  gamut: 'p3' | 'srgb'
  harmonyAngle?: number
}): { ramps: Ramp[]; colorDefinitions: ColorDefinition[] }
export function isColorLocked(color: ColorDefinition): boolean
export function editColorBase(color: ColorDefinition, anchorColor: string): ColorDefinition
export function setColorLock(color: ColorDefinition, locked: boolean): ColorDefinition
