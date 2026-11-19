import type { Ramp } from '../palette'

export function isReorderableRamp(ramp: Ramp): boolean
export function orderRampsForDisplay(ramps: Ramp[], colorOrder?: string[]): Ramp[]
export function withBrandSyncNames(ramps: Ramp[]): Ramp[]
