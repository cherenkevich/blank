export const isReorderableRamp = (ramp) => ramp.type === "system" || ramp.type === "custom";

/** Fixed brand/neutral prefix, then saved color order; new colors append. */
export function orderRampsForDisplay(ramps, colorOrder = []) {
  const colors = ramps.filter(isReorderableRamp);
  const byId = new Map(colors.map((ramp) => [ramp.id, ramp]));
  const ordered = [...new Set(colorOrder)].filter((id) => byId.has(id)).map((id) => byId.get(id));
  const seen = new Set(ordered.map((ramp) => ramp.id));
  return [
    ...ramps.filter((ramp) => ramp.type === "brand" || ramp.type === "brand-derived"),
    ...ramps.filter((ramp) => ramp.type === "neutral"),
    ...ordered,
    ...colors.filter((ramp) => !seen.has(ramp.id)),
  ];
}

/** Resolve inherited sources after renames. */
export function withBrandSyncNames(ramps) {
  const names = new Map(ramps.map((ramp) => [ramp.id, ramp.name]));
  return ramps.map((ramp) => ramp.brandMatch
    ? { ...ramp, brandSyncName: names.get(ramp.brandMatch.sourceId) }
    : ramp);
}
