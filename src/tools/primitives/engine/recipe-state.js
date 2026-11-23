export const RETIRED_RAMP_NAMES = Object.freeze(["cyan", "purple", "pink"]);

export const RECIPE_VERSION = 1;
export const RECIPE_STORAGE_KEY = "recipe-v1";

const HEX = /^#[0-9a-f]{6}$/i;
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HARMONY_ANGLES = Object.freeze({
  analogous: [10, 60],
  "split-complementary": [10, 60],
  triadic: [90, 150],
  tetradic: [45, 135],
});
const HARMONIES = new Set(["monochromatic", "analogous", "complementary", "split-complementary", "triadic", "tetradic"]);

const finiteInRange = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const clone = (value) => JSON.parse(JSON.stringify(value));

export function parseRecipeState(serialized) {
  try {
    const value = typeof serialized === "string" ? JSON.parse(serialized) : serialized;
    if (!value || value.version !== RECIPE_VERSION || !HEX.test(value.brand) || !HARMONIES.has(value.harmony)) return null;
    if (!finiteInRange(value.neutralTint, 0, 100) || !value.harmonyAngles || typeof value.harmonyAngles !== "object") return null;

    const harmonyAngles = {};
    for (const [harmony, [min, max]] of Object.entries(HARMONY_ANGLES)) {
      const angle = value.harmonyAngles[harmony];
      if (!finiteInRange(angle, min, max)) return null;
      harmonyAngles[harmony] = angle;
    }

    if (!Array.isArray(value.customRamps) || value.customRamps.length > 100) return null;
    const ids = new Set();
    const customRamps = [];
    for (const ramp of value.customRamps) {
      if (!ramp || typeof ramp.id !== "string" || !ramp.id || ids.has(ramp.id) || !KEBAB.test(ramp.name) || !HEX.test(ramp.anchorColor)) return null;
      ids.add(ramp.id);
      customRamps.push({ id: ramp.id, name: ramp.name, anchorColor: ramp.anchorColor.toUpperCase() });
    }

    if (!value.rampNames || Array.isArray(value.rampNames) || typeof value.rampNames !== "object") return null;
    const rampNames = {};
    for (const [id, name] of Object.entries(value.rampNames)) {
      if (!id || typeof name !== "string" || !KEBAB.test(name)) return null;
      rampNames[id] = name;
    }

    const colorState = {};
    if (value.colorRamps !== undefined) {
      if (!Array.isArray(value.colorRamps) || value.colorRamps.length > 120) return null;
      const colorIds = new Set();
      colorState.colorRamps = [];
      const roles = new Set(["brand-primary", "brand-secondary", "brand-tertiary", "brand-quaternary", "red", "orange", "yellow", "green", "blue"]);
      for (const color of value.colorRamps) {
        if (!color || typeof color.id !== "string" || !color.id || colorIds.has(color.id) || !KEBAB.test(color.name)) return null;
        if (!["auto", "manual"].includes(color.mode) || !["brand", "brand-derived", "system", "custom"].includes(color.type)) return null;
        // Older recipes can contain retired system scales.
        if (color.type === "system" && (RETIRED_RAMP_NAMES.includes(color.id)
            || (color.id === "amber" && color.autoRole === "amber"))) continue;
        if (color.autoRole !== undefined && (!roles.has(color.autoRole) || color.autoRole !== color.id)) return null;
        if (color.mode === "auto" && !color.autoRole) return null;
        const saved = { id: color.id, name: color.name, type: color.type, mode: color.mode, ...(color.autoRole ? { autoRole: color.autoRole } : {}), isUserSeed: Boolean(color.isUserSeed) };
        if (color.locked !== undefined) {
          if (typeof color.locked !== "boolean" || !["system", "custom"].includes(color.type)) return null;
          saved.locked = color.locked;
        }
        if (color.ignoredBrandMatch !== undefined) {
          const ignored = color.ignoredBrandMatch;
          if (color.type !== "system" || !ignored || typeof ignored.sourceId !== "string" || !ignored.sourceId || !ignored.anchorOklch) return null;
          const { l, c, h } = ignored.anchorOklch;
          if (!finiteInRange(l, 0, 1) || !finiteInRange(c, 0, 1) || !finiteInRange(h, 0, 360)) return null;
          saved.ignoredBrandMatch = { sourceId: ignored.sourceId, anchorOklch: { l, c, h } };
        }
        if (color.mode === "manual") {
          if (!HEX.test(color.anchorColor)) return null;
          saved.anchorColor = color.anchorColor.toUpperCase();
          if (color.anchorOklch !== undefined) {
            const { l, c, h } = color.anchorOklch;
            if (!finiteInRange(l, 0, 1) || !finiteInRange(c, 0, 1) || !finiteInRange(h, 0, 360)) return null;
            saved.anchorOklch = { l, c, h };
          }
        }
        colorIds.add(color.id);
        colorState.colorRamps.push(saved);
      }
      if (!Array.isArray(value.deletedRampIds) || value.deletedRampIds.length > 1000 || value.deletedRampIds.some((id) => typeof id !== "string" || !id || colorIds.has(id))) return null;
      colorState.deletedRampIds = [...new Set(value.deletedRampIds)];
    }

    if (value.rampOrder !== undefined) {
      if (!Array.isArray(value.rampOrder) || value.rampOrder.length > 120 || value.rampOrder.some((id) => typeof id !== "string" || !id) || new Set(value.rampOrder).size !== value.rampOrder.length) return null;
      colorState.rampOrder = [...value.rampOrder];
    }

    return {
      version: RECIPE_VERSION,
      brand: value.brand.toUpperCase(),
      harmony: value.harmony,
      harmonyAngles,
      neutralTint: value.neutralTint,
      customRamps,
      rampNames,
      ...colorState,
    };
  } catch {
    return null;
  }
}

export function createRecipeState({ brand, harmony, harmonyAngles, neutralTint, customRamps = [], rampNames, colorRamps, deletedRampIds = [], rampOrder }) {
  const candidate = {
    version: RECIPE_VERSION,
    brand,
    harmony,
    harmonyAngles,
    neutralTint,
    customRamps: customRamps.map(({ id, name, anchorColor }) => ({ id, name, anchorColor })),
    rampNames: Object.fromEntries(rampNames),
    ...(colorRamps ? { colorRamps, deletedRampIds } : {}),
    ...(rampOrder ? { rampOrder } : {}),
  };
  const validated = parseRecipeState(candidate);
  if (!validated) throw new Error("Cannot persist an invalid Blank recipe.");
  return validated;
}

export function restoreRecipeState(serialized, defaults) {
  return parseRecipeState(serialized) ?? clone(defaults);
}
