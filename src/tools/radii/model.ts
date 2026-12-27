import css from '../../tokens/radii.css?raw'
import { readRadii, type Shape } from '../token-css'

export { declarations, readRadii, validShapes, validSmoothing } from '../token-css'
export type Shapes = Record<string, Shape>
export type Publication = { revision: string | null; shapes: Shapes; smoothing: number }
export const bundled = readRadii(css)
export const families = Object.keys(bundled.shapes)
