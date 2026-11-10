export const spinnerSizes = { xxs: 12, xs: 16, s: 20, m: 24, l: 32, xl: 40 } as const

export type SpinnerSize = keyof typeof spinnerSizes

export function spinnerSizeToken(size: SpinnerSize) {
  return `var(--blank-spacing-${spinnerSizes[size]})`
}
