export const paletteColors = ['red', 'green', 'blue', 'orange', 'yellow'] as const

export type PaletteColor = typeof paletteColors[number]
