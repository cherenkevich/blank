/**
 * Brand harmony engine
 *
 * This module only decides which brand anchors exist. It deliberately knows
 * nothing about shade steps or ramp generation; palette-engine expands the
 * returned anchors separately.
 */

import { fitOklchToGamut, hexToOklch, oklchToHex } from "./palette-engine.js";

export const HARMONIES = Object.freeze({
  monochromatic: { label: "Monochromatic", angle: null, rotations: () => [] },
  analogous: { label: "Analogous", angle: { min: 10, max: 60, default: 30 }, rotations: (angle) => [-angle, angle] },
  complementary: { label: "Complementary", angle: null, rotations: () => [180] },
  "split-complementary": { label: "Split-complementary", angle: { min: 10, max: 60, default: 30 }, rotations: (angle) => [180 - angle, 180 + angle] },
  triadic: { label: "Triadic", angle: { min: 90, max: 150, default: 120 }, rotations: (angle) => [-angle, angle] },
  // Angle shapes a rectangular tetrad. The opposite pair stays 180° apart;
  // 90° produces the canonical square relationship.
  tetradic: { label: "Tetradic", angle: { min: 45, max: 135, default: 90 }, rotations: (angle) => [angle, 180, 180 + angle] },
});

const normalizeHue = (hue) => ((hue % 360) + 360) % 360;

export function deriveBrandHarmony(brandHex, harmony = "monochromatic", requestedAngle) {
  const scheme = HARMONIES[harmony] || HARMONIES.monochromatic;
  const primary = hexToOklch(brandHex);
  const angle = scheme.angle
    ? Math.min(scheme.angle.max, Math.max(scheme.angle.min, Number(requestedAngle ?? scheme.angle.default)))
    : null;
  const derivedNames = [
    { id: "brand-secondary", name: "brand-secondary" },
    { id: "brand-tertiary", name: "brand-tertiary" },
    { id: "brand-quaternary", name: "brand-quaternary" },
  ];
  return scheme.rotations(angle).map((rotation, index) => {
    const anchorOklch = fitOklchToGamut({
      l: primary.l,
      c: primary.c,
      h: normalizeHue(primary.h + rotation),
    }, "p3");
    return {
      id: derivedNames[index].id,
      name: derivedNames[index].name,
      type: "brand-derived",
      anchorColor: oklchToHex(anchorOklch),
      anchorOklch,
      harmony,
      harmonyAngle: angle,
      hueRotation: rotation,
    };
  });
}
