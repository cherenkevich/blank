import { hexToOklch } from "./palette-engine.js";

// Kept separate so the naming strategy can evolve without touching generation.
const HUE_FAMILIES = [
  [15, "red"], [45, "orange"], [105, "yellow"],
  [145, "green"], [180, "teal"], [210, "cyan"], [250, "blue"],
  [285, "indigo"], [315, "purple"], [345, "pink"], [360, "red"],
];

export function suggestRampName(hex) {
  const color = hexToOklch(hex);
  if (color.c < 0.025) return "gray";
  return HUE_FAMILIES.find(([upperHue]) => color.h < upperHue)?.[1] ?? "red";
}

export function normalizeRampName(value) {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function uniqueRampName(baseName, usedNames) {
  const used = new Set(usedNames.map((name) => name.trim().toLocaleLowerCase()));
  const base = normalizeRampName(baseName) || "color";
  if (!used.has(base.toLocaleLowerCase())) return base;
  let suffix = 2;
  while (used.has(`${base}-${suffix}`.toLocaleLowerCase())) suffix += 1;
  return `${base}-${suffix}`;
}
