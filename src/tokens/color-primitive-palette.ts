export type ColorPrimitivePalette = Record<string, string>

const colorName = /^color\/(?!base\/)[a-z0-9]+(?:-[a-z0-9]+)*\/(?:50|[1-9]00|950)$/
const hexColor = /^#[\da-f]{6}$/i

export function isColorPrimitivePalette(value: unknown): value is ColorPrimitivePalette {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const entries = Object.entries(value)
  return entries.length > 0 && entries.length <= 1320 && entries.every(([name, hex]) =>
    colorName.test(name) && typeof hex === 'string' && hexColor.test(hex),
  )
}
