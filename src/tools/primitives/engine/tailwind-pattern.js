/**
 * Tailwind-informed chromatic ramp patterns.
 *
 * The source values are isolated here so the palette engine only depends on a
 * generic hue-pattern interface. Lightness is stored directly, chroma is
 * normalized to each family's peak, and hue is converted to offsets from that
 * family's 500 shade before neighboring families are interpolated.
 */

export const REFERENCE_SHADE_STEPS = Object.freeze([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]);

const RAW_REFERENCE = Object.freeze({
  red: { l: [.971, .936, .885, .808, .704, .637, .577, .505, .444, .396, .258], c: [.013, .032, .062, .114, .191, .237, .245, .213, .177, .141, .092], h: [17.38, 17.717, 18.334, 19.571, 22.216, 25.331, 27.325, 27.518, 26.899, 25.723, 26.042] },
  orange: { l: [.98, .954, .901, .837, .75, .705, .646, .553, .47, .408, .266], c: [.016, .038, .076, .128, .183, .213, .222, .195, .157, .123, .079], h: [73.684, 75.164, 70.697, 66.29, 55.934, 47.604, 41.116, 38.402, 37.304, 38.172, 36.259] },
  amber: { l: [.987, .962, .924, .879, .828, .769, .666, .555, .473, .414, .279], c: [.022, .059, .12, .169, .189, .188, .179, .163, .137, .112, .077], h: [95.277, 95.617, 95.746, 91.605, 84.429, 70.08, 58.318, 48.998, 46.201, 45.904, 45.635] },
  yellow: { l: [.987, .973, .945, .905, .852, .795, .681, .554, .476, .421, .286], c: [.026, .071, .129, .182, .199, .184, .162, .135, .114, .095, .066], h: [102.212, 103.193, 101.54, 98.111, 91.936, 86.047, 75.834, 66.442, 61.907, 57.708, 53.813] },
  lime: { l: [.986, .967, .938, .897, .841, .768, .648, .532, .453, .405, .274], c: [.031, .067, .127, .196, .238, .233, .2, .157, .124, .101, .072], h: [120.757, 122.328, 124.321, 126.665, 128.85, 130.85, 131.684, 131.589, 130.933, 131.063, 132.109] },
  green: { l: [.982, .962, .925, .871, .792, .723, .627, .527, .448, .393, .266], c: [.018, .044, .084, .15, .209, .219, .194, .154, .119, .095, .065], h: [155.826, 156.743, 155.995, 154.449, 151.711, 149.579, 149.214, 150.069, 151.328, 152.535, 152.934] },
  emerald: { l: [.979, .95, .905, .845, .765, .696, .596, .508, .432, .378, .262], c: [.021, .052, .093, .143, .177, .17, .145, .118, .095, .077, .051], h: [166.113, 163.051, 164.15, 164.978, 163.223, 162.48, 163.225, 165.612, 166.913, 168.94, 172.552] },
  teal: { l: [.984, .953, .91, .855, .777, .704, .6, .511, .437, .386, .277], c: [.014, .051, .096, .138, .152, .14, .118, .096, .078, .063, .046], h: [180.72, 180.801, 180.426, 181.071, 181.912, 182.503, 184.704, 186.391, 188.216, 188.416, 192.524] },
  cyan: { l: [.984, .956, .917, .865, .789, .715, .609, .52, .45, .398, .302], c: [.019, .045, .08, .127, .154, .143, .126, .105, .085, .07, .056], h: [200.873, 203.388, 205.041, 207.078, 211.53, 215.221, 221.723, 223.128, 224.283, 227.392, 229.695] },
  sky: { l: [.977, .951, .901, .828, .746, .685, .588, .5, .443, .391, .293], c: [.013, .026, .058, .111, .16, .169, .158, .134, .11, .09, .066], h: [236.62, 236.824, 230.902, 230.318, 232.661, 237.323, 241.966, 242.749, 240.79, 240.876, 243.157] },
  blue: { l: [.97, .932, .882, .809, .707, .623, .546, .488, .424, .379, .282], c: [.014, .032, .059, .105, .165, .214, .245, .243, .199, .146, .091], h: [254.604, 255.585, 254.128, 251.813, 254.624, 259.815, 262.881, 264.376, 265.638, 265.522, 267.935] },
  indigo: { l: [.962, .93, .87, .785, .673, .585, .511, .457, .398, .359, .257], c: [.018, .034, .065, .115, .182, .233, .262, .24, .195, .144, .09], h: [272.314, 272.788, 274.039, 274.713, 276.935, 277.117, 276.966, 277.023, 277.366, 278.697, 281.288] },
  violet: { l: [.969, .943, .894, .811, .702, .606, .541, .491, .432, .38, .283], c: [.016, .029, .057, .111, .183, .25, .281, .27, .232, .189, .141], h: [293.756, 294.588, 293.283, 293.571, 293.541, 292.717, 293.009, 292.581, 292.759, 293.745, 291.089] },
  purple: { l: [.977, .946, .902, .827, .714, .627, .558, .496, .438, .381, .291], c: [.014, .033, .063, .119, .203, .265, .288, .265, .218, .176, .149], h: [308.299, 307.174, 306.703, 306.383, 305.504, 303.9, 302.321, 301.924, 303.724, 304.987, 302.717] },
  fuchsia: { l: [.977, .952, .903, .833, .74, .667, .591, .518, .452, .401, .293], c: [.017, .037, .076, .145, .238, .295, .293, .253, .211, .17, .136], h: [320.058, 318.852, 319.62, 321.434, 322.16, 322.15, 322.896, 323.949, 324.591, 325.612, 325.661] },
  pink: { l: [.971, .948, .899, .823, .718, .656, .592, .525, .459, .408, .284], c: [.014, .028, .061, .12, .202, .241, .249, .223, .187, .153, .109], h: [343.198, 342.258, 343.231, 346.018, 349.761, 354.308, .584, 3.958, 3.815, 2.432, 3.907] },
  rose: { l: [.969, .941, .892, .81, .712, .645, .586, .514, .455, .41, .271], c: [.015, .03, .058, .117, .194, .246, .253, .222, .188, .159, .105], h: [12.422, 12.58, 10.001, 11.638, 13.428, 16.439, 17.585, 16.935, 13.697, 10.272, 12.094] },
});

const normalizeHue = (hue) => ((hue % 360) + 360) % 360;
const signedHueDelta = (hue, origin) => ((hue - origin + 540) % 360) - 180;
const smoothstep = (value) => value * value * (3 - 2 * value);
const lerp = (a, b, amount) => a + (b - a) * amount;
const lerpArray = (a, b, amount) => a.map((value, index) => lerp(value, b[index], amount));

function normalizeFamily(name, values) {
  const referenceHue = values.h[5];
  const peakChroma = Math.max(...values.c);
  return Object.freeze({
    name,
    referenceHue,
    lightness: Object.freeze([...values.l]),
    chromaShape: Object.freeze(values.c.map((chroma) => chroma / peakChroma)),
    hueOffsets: Object.freeze(values.h.map((hue) => signedHueDelta(hue, referenceHue))),
    peakChroma,
  });
}

export const TAILWIND_CHROMATIC_REFERENCE = Object.freeze(
  Object.entries(RAW_REFERENCE)
    .map(([name, values]) => normalizeFamily(name, values))
    .sort((a, b) => a.referenceHue - b.referenceHue),
);

function neighborsForHue(inputHue) {
  const hue = normalizeHue(inputHue);
  const samples = TAILWIND_CHROMATIC_REFERENCE;
  const firstHue = samples[0].referenceHue;
  const adjustedHue = hue < firstHue ? hue + 360 : hue;

  for (let index = 0; index < samples.length; index += 1) {
    const lower = samples[index];
    const upper = samples[(index + 1) % samples.length];
    const upperHue = index === samples.length - 1 ? upper.referenceHue + 360 : upper.referenceHue;
    if (adjustedHue >= lower.referenceHue && adjustedHue <= upperHue) {
      const linearMix = (adjustedHue - lower.referenceHue) / (upperHue - lower.referenceHue);
      return { lower, upper, mix: smoothstep(linearMix) };
    }
  }
  return { lower: samples[0], upper: samples[0], mix: 0 };
}

/** Return a continuous, hue-dependent normalized ramp pattern. */
export function getRampPatternForHue(hue) {
  const { lower, upper, mix } = neighborsForHue(hue);
  return {
    lightness: lerpArray(lower.lightness, upper.lightness, mix),
    chromaShape: lerpArray(lower.chromaShape, upper.chromaShape, mix),
    hueOffsets: lerpArray(lower.hueOffsets, upper.hueOffsets, mix),
    referencePeakChroma: lerp(lower.peakChroma, upper.peakChroma, mix),
    referenceFamilies: [lower.name, upper.name],
    mix,
  };
}
