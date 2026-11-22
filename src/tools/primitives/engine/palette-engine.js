/**
 * epal palette engine
 * Pure color math + ramp generation. There are no DOM dependencies, and every
 * chromatic palette—built-in or user-created—flows through the same ramp model.
 */

import { deriveBrandHarmony } from "./harmony-engine.js";
import { getRampPatternForHue } from "./tailwind-pattern.js";

export const SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const CHROMATIC_LIGHTNESS = [0.98, 0.95, 0.91, 0.85, 0.77, 0.69, 0.60, 0.52, 0.44, 0.365, 0.26];
// Neutral remains an independent epal model and deliberately does not learn
// from Tailwind's gray families in this iteration.
const NEUTRAL_LIGHTNESS = [0.975, 0.945, 0.89, 0.815, 0.72, 0.625, 0.535, 0.45, 0.365, 0.275, 0.19];

export const AUTO_OVERRIDES = Object.freeze({
  anchorPosition: "auto",
  lightnessRange: "auto",
  chroma: "auto",
  hueShift: "auto",
});

// Brand character adjusts the intensity of canonical chromatic families, not
// their hue identity or per-family shape. Keep these limits centralized so the
// experimental model can be tuned without changing individual ramp logic.
export const PROJECT_COLOR_CHARACTER_MODEL = Object.freeze({
  vividChromaInfluence: 0.5,
  minimumReferenceChroma: 0.025,
  maximumChromaMultiplier: 1.2,
});

// Hand-picked anchors keep system families recognizable. They use the exact
// same generator and data shape as brand-primary and custom ramps.
export const BUILT_IN_RAMPS = Object.freeze([
  { id: "brand-primary", name: "brand-primary", type: "brand", anchorColor: null },
  { id: "red", name: "red", type: "system", anchorColor: "#E5484D" },
  { id: "orange", name: "orange", type: "system", anchorColor: "#F76B15" },
  { id: "yellow", name: "yellow", type: "system", anchorColor: "#D9BC00" },
  { id: "green", name: "green", type: "system", anchorColor: "#30A46C" },
  { id: "cyan", name: "cyan", type: "system", anchorColor: "#12A594" },
  { id: "blue", name: "blue", type: "system", anchorColor: "#3E63DD" },
  { id: "purple", name: "purple", type: "system", anchorColor: "#8E4EC6" },
  { id: "pink", name: "pink", type: "system", anchorColor: "#D6409F" },
]);

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const round = (value, places = 3) => Number(value.toFixed(places));
const toRadians = (degrees) => (degrees * Math.PI) / 180;
const normalizeHue = (hue) => ((hue % 360) + 360) % 360;

export function hexToOklch(hex) {
  const normalized = hex.replace("#", "");
  const rgb = [0, 2, 4].map((index) => parseInt(normalized.slice(index, index + 2), 16) / 255);
  return linearSrgbToOklch(rgb.map(srgbToLinear));
}

export function hexToOklchCss(hex) {
  const { l, c, h } = hexToOklch(hex);
  const chroma = round(c, 7);
  return `oklch(${round(l * 100, 5)}% ${chroma} ${chroma ? round(h, 4) % 360 : 0})`;
}

function srgbToLinear(value) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(value) {
  return value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
}

function linearSrgbToOklch([r, g, b]) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const lRoot = Math.cbrt(l), mRoot = Math.cbrt(m), sRoot = Math.cbrt(s);
  const L = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const a = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const bAxis = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;
  return { l: L, c: Math.hypot(a, bAxis), h: normalizeHue((Math.atan2(bAxis, a) * 180) / Math.PI) };
}

function oklchToLinearSrgb({ l, c, h }) {
  const angle = toRadians(h), a = c * Math.cos(angle), b = c * Math.sin(angle);
  const lRoot = l + 0.3963377774 * a + 0.2158037573 * b;
  const mRoot = l - 0.1055613458 * a - 0.0638541728 * b;
  const sRoot = l - 0.0894841775 * a - 1.291485548 * b;
  const ll = lRoot ** 3, mm = mRoot ** 3, ss = sRoot ** 3;
  return [
    4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss,
    -1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss,
    -0.0041960863 * ll - 0.7034186147 * mm + 1.707614701 * ss,
  ];
}

function linearSrgbToLinearP3([r, g, b]) {
  const x = 0.4124564 * r + 0.3575761 * g + 0.1804375 * b;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = 0.0193339 * r + 0.119192 * g + 0.9503041 * b;
  return [2.4934969 * x - 0.9313836 * y - 0.4027108 * z, -0.829489 * x + 1.762664 * y + 0.0236247 * z, 0.0358458 * x - 0.0761724 * y + 0.9568845 * z];
}

const inUnitGamut = (channels) => channels.every((channel) => channel >= -0.000001 && channel <= 1.000001);
function channelsForGamut(oklch, gamut) {
  const srgb = oklchToLinearSrgb(oklch);
  return gamut === "p3" ? linearSrgbToLinearP3(srgb) : srgb;
}

export function isOklchInGamut(oklch, gamut = "p3") {
  return inUnitGamut(channelsForGamut(oklch, gamut));
}

function mapToGamut(oklch, gamut) {
  if (inUnitGamut(channelsForGamut(oklch, gamut))) return { ...oklch, mapped: false };
  let low = 0, high = oklch.c;
  for (let iteration = 0; iteration < 24; iteration += 1) {
    const mid = (low + high) / 2;
    if (inUnitGamut(channelsForGamut({ ...oklch, c: mid }, gamut))) low = mid;
    else high = mid;
  }
  return { ...oklch, c: low, mapped: true, requestedChroma: oklch.c };
}

export function fitOklchToGamut(oklch, gamut = "p3") {
  const mapped = mapToGamut(oklch, gamut);
  return { l: mapped.l, c: mapped.c, h: mapped.h };
}

function rgbToHex(channels) {
  return `#${channels.map((channel) => Math.round(clamp(linearToSrgb(channel)) * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function oklchToHex(oklch) {
  return rgbToHex(oklchToLinearSrgb(oklch));
}

function serializeColor(oklch, gamut) {
  // Achromatic OKLab maps exactly to equal RGB channels. Avoid tiny matrix
  // approximation errors introducing a tint in either sRGB or Display P3.
  const srgbLinear = oklch.c === 0 ? Array(3).fill(oklch.l ** 3) : oklchToLinearSrgb(oklch);
  const p3 = (oklch.c === 0 ? srgbLinear : linearSrgbToLinearP3(srgbLinear)).map((channel) => clamp(linearToSrgb(channel)));
  return {
    ...oklch,
    hex: rgbToHex(srgbLinear),
    css: gamut === "p3" ? `color(display-p3 ${p3.map((v) => v.toFixed(4)).join(" ")})` : rgbToHex(srgbLinear),
    oklch: `oklch(${round(oklch.l * 100, 1)}% ${round(oklch.c, 3)} ${round(oklch.h, 1)})`,
    display: { l: round(oklch.l * 100, 1), c: round(oklch.c, 3), h: round(oklch.h, 1) },
  };
}

function nearestLightnessIndex(lightness, lightnessProfile) {
  return lightnessProfile.reduce((best, value, index) => Math.abs(value - lightness) < Math.abs(lightnessProfile[best] - lightness) ? index : best, 0);
}

function continuousPositionForLightness(lightness, lightnessProfile) {
  if (lightness >= lightnessProfile[0]) return 0;
  if (lightness <= lightnessProfile.at(-1)) return lightnessProfile.length - 1;
  for (let index = 0; index < lightnessProfile.length - 1; index += 1) {
    const light = lightnessProfile[index];
    const dark = lightnessProfile[index + 1];
    if (lightness <= light && lightness >= dark) return index + (light - lightness) / (light - dark);
  }
  return nearestLightnessIndex(lightness, lightnessProfile);
}

function interpolateAtPosition(values, position) {
  const lowerIndex = Math.floor(position);
  const upperIndex = Math.min(values.length - 1, Math.ceil(position));
  const mix = position - lowerIndex;
  return values[lowerIndex] + (values[upperIndex] - values[lowerIndex]) * mix;
}

function interpolateReferenceChroma(lightness, pattern) {
  const absoluteChroma = pattern.chromaShape.map((value) => value * pattern.referencePeakChroma);
  if (lightness >= pattern.lightness[0]) return absoluteChroma[0];
  if (lightness <= pattern.lightness.at(-1)) return absoluteChroma.at(-1);

  for (let index = 0; index < pattern.lightness.length - 1; index += 1) {
    const light = pattern.lightness[index];
    const dark = pattern.lightness[index + 1];
    if (lightness <= light && lightness >= dark) {
      const mix = (light - lightness) / (light - dark);
      return absoluteChroma[index] + (absoluteChroma[index + 1] - absoluteChroma[index]) * mix;
    }
  }
  return pattern.referencePeakChroma;
}

/** Derive a deterministic project-level chroma character from the Brand seed. */
export function deriveBrandChromaCharacter(brand) {
  const brandOklch = typeof brand === "string" ? hexToOklch(brand) : { ...brand };
  const pattern = getRampPatternForHue(brandOklch.h);
  const requestedReferenceChroma = interpolateReferenceChroma(brandOklch.l, pattern);
  const gamutReferenceChroma = fitOklchToGamut({ ...brandOklch, c: requestedReferenceChroma }, "p3").c;
  const expectedReferenceChroma = Math.max(PROJECT_COLOR_CHARACTER_MODEL.minimumReferenceChroma, gamutReferenceChroma);
  const rawRatio = brandOklch.c / expectedReferenceChroma;
  // Muted evidence is allowed to reach zero naturally. Only vivid deviation is
  // attenuated, preventing extreme Brands from making every family neon.
  const effectiveRatioBeforeClamp = rawRatio <= 1
    ? rawRatio
    : 1 + (rawRatio - 1) * PROJECT_COLOR_CHARACTER_MODEL.vividChromaInfluence;
  const effectiveRatio = Math.min(effectiveRatioBeforeClamp, PROJECT_COLOR_CHARACTER_MODEL.maximumChromaMultiplier);
  const classification = effectiveRatio < 0.94 ? "muted" : effectiveRatio > 1.06 ? "vivid" : "typical";

  return {
    brandOklch: { l: round(brandOklch.l, 6), c: round(brandOklch.c, 6), h: round(brandOklch.h, 6) },
    expectedReferenceChroma: round(expectedReferenceChroma, 6),
    rawRatio: round(rawRatio, 6),
    effectiveRatioBeforeClamp: round(effectiveRatioBeforeClamp, 6),
    effectiveRatio: round(effectiveRatio, 6),
    safeguardApplied: effectiveRatioBeforeClamp > PROJECT_COLOR_CHARACTER_MODEL.maximumChromaMultiplier ? "maximum-chroma" : "none",
    upperClampApplied: effectiveRatioBeforeClamp > PROJECT_COLOR_CHARACTER_MODEL.maximumChromaMultiplier,
    classification,
  };
}

function relativeLightnessAt(index, seedPosition, anchor, pattern) {
  const referenceAnchor = interpolateAtPosition(pattern.lightness, seedPosition);
  const referenceDelta = interpolateAtPosition(pattern.lightness, index) - referenceAnchor;
  if (referenceDelta === 0) return anchor.l;

  const lightSpan = pattern.lightness[0] - referenceAnchor;
  const darkSpan = referenceAnchor - pattern.lightness.at(-1);
  const lightScale = lightSpan > 0 ? Math.min(1, Math.max(0, (0.995 - anchor.l) / lightSpan)) : 1;
  const darkScale = darkSpan > 0 ? Math.min(1, Math.max(0, (anchor.l - 0.12) / darkSpan)) : 1;
  return clamp(anchor.l + referenceDelta * (referenceDelta > 0 ? lightScale : darkScale), 0.05, 0.995);
}

/** Generate any chromatic ramp from a hue-aware, anchor-relative pattern. */
export function generateColorRamp(definition, options, { discreteSeedPosition = false } = {}) {
  const anchor = definition.anchorOklch ? { ...definition.anchorOklch } : hexToOklch(definition.anchorColor);
  const pattern = getRampPatternForHue(anchor.h);
  const continuousSeedPosition = continuousPositionForLightness(anchor.l, pattern.lightness);
  const seedPosition = discreteSeedPosition ? nearestLightnessIndex(anchor.l, pattern.lightness) : continuousSeedPosition;
  const anchorIndex = Math.round(seedPosition);
  const anchorShape = Math.max(interpolateAtPosition(pattern.chromaShape, seedPosition), 0.08);
  const anchorHueOffset = interpolateAtPosition(pattern.hueOffsets, seedPosition);
  // Preserve the established full-strength chroma behavior as a fixed rule.
  const seedDerivedPeak = anchor.c / anchorShape;
  const hueCapacity = Math.min(0.38, Math.max(pattern.referencePeakChroma * 1.3, anchor.c));
  const peakChroma = Math.min(seedDerivedPeak, hueCapacity);
  const lastIndex = SHADE_STEPS.length - 1;
  const continuousScale = SHADE_STEPS.map((shade, index) => {
    // Resample both sides of the profile so the exact seed lands on its
    // numbered shade without leaving the neighboring samples behind.
    let position = seedPosition;
    if (index < anchorIndex) {
      position = seedPosition * index / anchorIndex;
    } else if (index > anchorIndex) {
      position += (lastIndex - seedPosition) * (index - anchorIndex) / (lastIndex - anchorIndex);
    }
    const relativeHueOffset = clamp(interpolateAtPosition(pattern.hueOffsets, position) - anchorHueOffset, -32, 32);
    const requested = {
      l: relativeLightnessAt(position, seedPosition, anchor, pattern),
      c: Math.max(0, peakChroma * interpolateAtPosition(pattern.chromaShape, position)),
      h: normalizeHue(anchor.h + relativeHueOffset),
    };
    return { shade, ...serializeColor(mapToGamut(requested, options.gamut), options.gamut) };
  });
  const generatedScale = continuousScale.map((color, index) => index === anchorIndex
    ? { shade: color.shade, ...serializeColor({ ...anchor, mapped: false, anchor: true, input: Boolean(definition.isUserSeed) }, options.gamut) }
    : color);
  return {
    ...definition,
    overrides: { ...AUTO_OVERRIDES, ...(definition.overrides || {}) },
    anchorPosition: SHADE_STEPS[anchorIndex],
    rampPattern: {
      referenceFamilies: pattern.referenceFamilies,
      mix: pattern.mix,
      seedPosition: round(seedPosition, 6),
      referenceLightness: round(interpolateAtPosition(pattern.lightness, seedPosition), 6),
      referenceChromaShape: round(anchorShape, 6),
      referenceHueOffset: round(anchorHueOffset, 6),
    },
    continuousScale,
    gamutReductions: continuousScale.filter((color) => color.mapped).length,
    generatedScale,
    colors: generatedScale,
  };
}

function sampleRampAtLightness(colors, l) {
  const darkerIndex = colors.findIndex((color) => color.l <= l);
  if (darkerIndex <= 0) {
    const edge = darkerIndex === 0 ? colors[0] : colors.at(-1);
    return { l, c: edge.c, h: edge.h };
  }

  const lighter = colors[darkerIndex - 1];
  const darker = colors[darkerIndex];
  const mix = (lighter.l - l) / (lighter.l - darker.l);
  const hueDelta = ((darker.h - lighter.h + 540) % 360) - 180;
  return { l, c: lighter.c + (darker.c - lighter.c) * mix, h: normalizeHue(lighter.h + hueDelta * mix) };
}

function alignRampLightness(ramp, gamut) {
  const base = ramp.generatedScale.find((color) => color.anchor);
  const baseIndex = nearestLightnessIndex(base.l, CHROMATIC_LIGHTNESS);
  const baseTarget = CHROMATIC_LIGHTNESS[baseIndex];
  const generatedScale = SHADE_STEPS.map((shade, index) => {
    if (index === baseIndex) return { ...base, shade };

    // Taper the exact base's offset to zero at the ends of the scale.
    const endpoint = index < baseIndex ? CHROMATIC_LIGHTNESS[0] : CHROMATIC_LIGHTNESS.at(-1);
    const target = CHROMATIC_LIGHTNESS[index];
    const weight = (target - endpoint) / (baseTarget - endpoint);
    const l = target + (base.l - baseTarget) * weight;
    const color = mapToGamut(sampleRampAtLightness(ramp.generatedScale, l), gamut);
    const serialized = serializeColor(color, gamut);
    const hex = gamut === "p3" ? oklchToHex(mapToGamut(color, "srgb")) : serialized.hex;
    return { shade, ...serialized, hex };
  });
  return {
    ...ramp,
    anchorPosition: SHADE_STEPS[baseIndex],
    generatedScale,
    colors: generatedScale,
    gamutReductions: generatedScale.filter((color) => color.mapped).length,
  };
}

/** Preserve the pre-continuity canonical baseline used by built-in families. */
export function generateCanonicalColorRamp(definition, options) {
  return generateColorRamp(definition, options, { discreteSeedPosition: true });
}

/** Apply project character to a canonical family without altering its L/H trajectory. */
export function generateCanonicalFamily(definition, options, projectCharacter) {
  const canonical = generateCanonicalColorRamp(definition, options);
  const effectiveRatio = projectCharacter.effectiveRatio;
  const adjustScale = (scale) => scale.map((color) => {
    const requested = { l: color.l, c: color.c * effectiveRatio, h: color.h };
    const adjusted = { shade: color.shade, ...serializeColor(mapToGamut(requested, options.gamut), options.gamut) };
    if (color.anchor) adjusted.anchor = true;
    if (color.input) adjusted.input = true;
    return adjusted;
  });
  const generatedScale = adjustScale(canonical.generatedScale);
  const continuousScale = adjustScale(canonical.continuousScale);
  return {
    ...canonical,
    projectCharacter: { effectiveRatio, classification: projectCharacter.classification },
    continuousScale,
    gamutReductions: continuousScale.filter((color) => color.mapped).length,
    generatedScale,
    colors: generatedScale,
  };
}

function generateNeutral(options, brandOklch) {
  const tint = options.neutralTint / 100;
  const generatedScale = SHADE_STEPS.map((shade, index) => {
    const middleBias = 0.65 + 0.35 * Math.sin((index / 10) * Math.PI);
    // Scale the entire tint range from zero, preserving the existing 100% tint.
    const requested = { l: NEUTRAL_LIGHTNESS[index], c: tint * (0.0015 + 0.026 * middleBias), h: tint === 0 ? 0 : brandOklch.h };
    return { shade, ...serializeColor(mapToGamut(requested, options.gamut), options.gamut) };
  });
  return { id: "neutral", name: "neutral", type: "neutral", anchorColor: null, overrides: { ...AUTO_OVERRIDES }, anchorPosition: null, generatedScale, colors: generatedScale };
}

/** Algorithm proposals only: every chromatic color uses the same scale generator. */
export function proposeColorRamps(brand, derivedBrandRamps = []) {
  const character = deriveBrandChromaCharacter(brand);
  return [
    { ...BUILT_IN_RAMPS[0], anchorColor: brand, isUserSeed: true },
    ...derivedBrandRamps,
    ...BUILT_IN_RAMPS.slice(1).map((definition) => {
      const anchor = hexToOklch(definition.anchorColor);
      const anchorOklch = fitOklchToGamut({ ...anchor, c: anchor.c * character.effectiveRatio }, "p3");
      return { ...definition, anchorColor: oklchToHex(anchorOklch), anchorOklch };
    }),
  ].map((ramp) => ramp.id === "brand-primary"
    ? { ...ramp, mode: "manual" }
    : { ...ramp, mode: "auto", autoRole: ramp.id });
}

export function reconcileColorRamps(colors, proposals, deletedRampIds = []) {
  const deleted = new Set(deletedRampIds);
  const existing = new Map(colors.map((color) => [color.id, color]));
  const proposed = new Set(proposals.map((color) => color.id));
  return [
    ...proposals.filter((color) => color.type !== "system" || !deleted.has(color.id)).map((color) => color.id === "brand-primary" ? { ...color, name: existing.get(color.id)?.name ?? color.name } : existing.get(color.id) ?? color),
    ...colors.filter((color) => !deleted.has(color.id) && !proposed.has(color.id) && color.type !== "brand-derived" && color.mode === "manual"),
  ];
}

export function isColorLocked(color) {
  return color.locked ?? (color.mode === "manual" || Boolean(color.ignoredBrandMatch));
}

export function setColorLock(color, locked) {
  if (color.type === "brand") return color;
  if (color.type !== "brand-derived") return { ...color, locked };
  if (locked) return { ...color, mode: "manual" };
  const { anchorColor: _anchorColor, anchorOklch: _anchorOklch, ...rest } = color;
  return { ...rest, mode: "auto", autoRole: color.id };
}

/** A manual edit pins the supplied HEX as the scale's own base. */
export function editColorBase(color, anchorColor) {
  const { anchorOklch: _anchorOklch, ...rest } = color;
  return setColorLock({ ...rest, mode: "manual", anchorColor: anchorColor.toUpperCase() }, true);
}

export function primaryBaseColor(colorRamps, fallback = "#635BFF") {
  return colorRamps?.find((color) => color.id === "brand-primary" && color.mode === "manual")?.anchorColor ?? fallback;
}

// Hue-family matching deliberately ignores lightness and chroma magnitude,
// except for the guard against unstable hue in near-neutral brand colors.
export const BRAND_HUE_INHERITANCE_THRESHOLD = 12;
export const BRAND_MIN_INHERITANCE_CHROMA = 0.03;
export const hueDistance = (a, b) => Math.abs(((a - b + 540) % 360 + 360) % 360 - 180);

export function resolveColorRoleSources(definitions) {
  const sources = Object.fromEntries(definitions.map((color) => [color.id, color.id]));
  const brands = definitions
    .filter((color) => color.type === "brand" || color.type === "brand-derived")
    .map((color) => ({ id: color.id, base: color.anchorOklch ?? hexToOklch(color.anchorColor) }))
    .filter(({ base }) => base.c >= BRAND_MIN_INHERITANCE_CHROMA);

  for (const color of definitions) {
    if ((color.type !== "system" && color.type !== "custom") || isColorLocked(color)) continue;
    const base = color.anchorOklch ?? hexToOklch(color.anchorColor);
    if (base.c < BRAND_MIN_INHERITANCE_CHROMA) continue;
    let bestDistance = Infinity;
    for (const brand of brands) {
      const distance = hueDistance(base.h, brand.base.h);
      if (distance > BRAND_HUE_INHERITANCE_THRESHOLD || distance >= bestDistance - 0.000001) continue;
      sources[color.id] = brand.id;
      bestDistance = distance;
    }
  }
  return sources;
}

export function generatePalette({ brand = "#635BFF", neutralTint = 3, gamut = "p3", derivedBrandRamps = [], customRamps = [], colorRamps, deletedRampIds = [], harmony, harmonyAngle, inheritBrandColors = true } = {}) {
  brand = primaryBaseColor(colorRamps, brand);
  if (harmony) derivedBrandRamps = deriveBrandHarmony(brand, harmony, harmonyAngle);
  const options = { brand, neutralTint, gamut };
  const proposals = proposeColorRamps(brand, derivedBrandRamps);
  const byRole = new Map(proposals.map((color) => [color.autoRole, color]));
  const colors = reconcileColorRamps(colorRamps ?? customRamps.map((color) => ({ ...color, mode: "manual", isUserSeed: true })), proposals, deletedRampIds);
  const calculatedDefinitions = colors.map((color) => {
    const { ignoredBrandMatch, brandMatch: _brandMatch, ...definition } = color;
    const lock = definition.locked ?? (ignoredBrandMatch ? true : undefined);
    const base = definition.mode === "auto"
      ? { ...byRole.get(definition.autoRole), id: definition.id, name: definition.name }
      : definition;
    return { ...base, ...(lock !== undefined && { locked: lock }) };
  });
  const roleSources = inheritBrandColors ? resolveColorRoleSources(calculatedDefinitions)
    : Object.fromEntries(calculatedDefinitions.map((color) => [color.id, color.id]));
  const byDefinitionId = new Map(calculatedDefinitions.map((color) => [color.id, color]));
  const colorDefinitions = calculatedDefinitions.map((color) => {
    const sourceId = roleSources[color.id];
    if (sourceId === color.id) return color;
    const source = byDefinitionId.get(sourceId);
    return { ...color, brandMatch: { sourceId, anchorOklch: { ...(source.anchorOklch ?? hexToOklch(source.anchorColor)) } } };
  });
  const chromatic = colorDefinitions.map((definition) => {
    const source = byDefinitionId.get(definition.brandMatch?.sourceId);
    const base = source ? { ...definition, anchorColor: source.anchorColor, anchorOklch: source.anchorOklch } : definition;
    return alignRampLightness(generateColorRamp(base, options), gamut);
  });
  const brandOklch = hexToOklch(brand);
  const palettes = [...chromatic, generateNeutral(options, brandOklch)];
  const byId = Object.fromEntries(palettes.map((ramp) => [ramp.id, ramp.generatedScale]));
  const byName = Object.fromEntries(palettes.map((ramp) => [ramp.name.toLowerCase(), ramp.generatedScale]));
  return {
    meta: { ...options, brandOklch, projectCharacter: deriveBrandChromaCharacter(brand), shades: SHADE_STEPS, generatedAt: Date.now() },
    ramps: palettes,
    palettes,
    colorDefinitions,
    roleSources,
    byId,
    byName,
  };
}
