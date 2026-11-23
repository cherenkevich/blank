export const RETIRED_RAMP_NAMES: readonly string[]
import type { Recipe } from '../palette'

type SavedRecipe = Omit<Recipe, 'colorRamps' | 'deletedRampIds' | 'rampOrder'>
  & Partial<Pick<Recipe, 'colorRamps' | 'deletedRampIds' | 'rampOrder'>>

export const RECIPE_VERSION: number
export function restoreRecipeState(serialized: string | null, defaults: Recipe): SavedRecipe
