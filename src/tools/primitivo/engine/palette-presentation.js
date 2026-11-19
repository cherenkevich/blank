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

function sameSwatches(a, b) {
  return a.length > 0 && a.length === b.length && a.every((shade, index) =>
    shade.shade === b[index].shade && shade.css === b[index].css && shade.hex === b[index].hex);
}

/** Resolve source names after renames, including exact matches of independent ramps. */
export function withBrandSyncNames(ramps) {
  const names = new Map(ramps.map((ramp) => [ramp.id, ramp.name]));
  const brandRamps = ramps.filter((ramp) => ramp.type === "brand" || ramp.type === "brand-derived");
  return ramps.map((ramp) => {
    if (!isReorderableRamp(ramp)) return ramp;
    const brandSyncName = names.get(ramp.brandMatch?.sourceId)
      ?? brandRamps.find((brand) => sameSwatches(ramp.generatedScale, brand.generatedScale))?.name;
    return { ...ramp, brandSyncName };
  });
}
