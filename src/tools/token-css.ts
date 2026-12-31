// Parse the declaration formats emitted by Blank. Keep var() references intact
// so the editors can distinguish two roles that resolve to the same color.
export type ThemeColor = { primitive: string; opacity: number | null }
export type ThemeColors = Record<string, Record<string, ThemeColor>>
export const modes = [{ name: 'Light', modeId: '407:0' }, { name: 'Dark', modeId: '414:0' }]
export const roleVersion = 4

export function colorCssName(name: string) {
  return '--blank-' + name.replaceAll('/', '-')
}

export function themeColorCss(color: ThemeColor) {
  const base = `var(${colorCssName(color.primitive)})`
  return color.opacity === null || color.opacity === 100 ? base : `color-mix(in srgb, ${base} ${color.opacity}%, transparent)`
}

export function primitiveNames(css: string) {
  return Array.from(css.matchAll(/--blank-color-([a-z0-9-]+)-(black|white|\d+):/g), ([, family, shade]) => `color/${family}/${shade}`)
}

export function readThemes(css: string): ThemeColors {
  const colors: ThemeColors = {}
  for (const { name, modeId } of modes) {
    const body = css.split(`[data-theme="${name.toLowerCase()}"] {`)[1]?.split('}')[0]
    if (body === undefined) throw new Error(`Missing ${name} declarations.`)
    const entries: Record<string, ThemeColor> = {}
    for (const [, token, value] of body.matchAll(/--blank-color-([a-z0-9-]+):\s*([^;]+);/g)) {
      const parts = /^(static-content|static-bg|content-active|border-active|bg-active|layer|content|border|bg)-(.+)$/.exec(token)
      const ref = /var\(--blank-color-([a-z0-9-]+)-(black|white|\d+)\)/.exec(value)
      if (!parts || !ref) throw new Error(`Invalid color role: ${token}`)
      const group = parts[1].replace('static-', 'static/')
      const role = `color/${group}/${parts[2]}`
      let opacity = null
      if (value.startsWith('color-mix(')) {
        const match = /(?:--blank-opacity-(\d+)| (\d+)%|calc\(([\d.]+) \* 100%\))/.exec(value)
        if (!match) throw new Error(`Invalid opacity: ${token}`)
        opacity = Number(match[1] ?? match[2] ?? Math.round(Number(match[3]) * 100))
      }
      entries[role] = { primitive: `color/${ref[1]}/${ref[2]}`, opacity }
    }
    colors[modeId] = entries
  }
  return colors
}

export const shapeValues = { none: '0px', auto: 'initial', full: 'var(--blank-radius-full)' } as const
export type Shape = keyof typeof shapeValues
export function readRadii(css: string) {
  const shapes: Record<string, Shape> = {}
  for (const [, name, value] of css.matchAll(/--blank-shape-([a-z-]+):\s*([^;]+);/g)) {
    const mode = (Object.keys(shapeValues) as Shape[]).find(key => shapeValues[key] === value)
    if (!mode) throw new Error(`Invalid shape: ${name}`)
    shapes[name] = mode
  }
  const smoothing = Number(/--blank-corner-smoothing:\s*([\d.]+);/.exec(css)?.[1])
  const scale = Number(/--blank-radius-scale:\s*([^;]+);/.exec(css)?.[1] ?? 100)
  return { shapes, smoothing, scale }
}

export function validScale(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 200
}

export function validSmoothing(value: unknown): value is number {
  return typeof value === 'number' && value >= 1 && value <= 2 && Number(value.toFixed(2)) === value
}

export function validShapes(value: unknown, families: string[]): value is Record<string, Shape> {
  if (!value || typeof value !== 'object' || Object.keys(value).length !== families.length) return false
  return families.every(key => Object.keys(shapeValues).includes((value as Record<string, Shape>)[key]))
}

export function declarations(shapes: Record<string, Shape>) {
  return Object.fromEntries(Object.entries(shapes).map(([key, mode]) => [`--blank-shape-${key}`, shapeValues[mode]]))
}
