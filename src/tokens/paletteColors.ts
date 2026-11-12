export const paletteColors = ['red', 'amber', 'green', 'blue', 'orange', 'yellow', 'cyan', 'purple', 'pink'] as const

export type PaletteColor = typeof paletteColors[number]
