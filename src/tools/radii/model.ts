import defaults from './defaults.json' with { type: 'json' }

export type Family = keyof typeof defaults
const values = { none: '0px', auto: 'initial', full: 'var(--blank-radius-full)' } as const
export type Shapes = Record<Family, keyof typeof values>
export type Publication = { revision: string | null; shapes: Shapes; smoothing: number }
export const families = Object.keys(defaults) as Family[]
export function validSmoothing(value: unknown): value is number {
  return typeof value === 'number' && value >= 1 && value <= 2 && Number(value.toFixed(2)) === value
}

export function validShapes(value: unknown): value is Shapes {
  if (!value || typeof value !== 'object' || Object.keys(value).length !== families.length) return false
  return families.every(key => Object.keys(values).includes((value as Shapes)[key]))
}

export function declarations(shapes: Shapes) {
  return Object.fromEntries(families.map(key => [
    `--blank-shape-${key}`, values[shapes[key]],
  ]))
}
