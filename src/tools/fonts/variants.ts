import type { Entry } from './model'

const web = (font: Entry) => font.format === 'WOFF' || font.format === 'WOFF2'
const variable = (font: Entry) => Object.keys(font.axes).length > 0

// Compare the actual cut, before optical sizes and widths are grouped for navigation.
function cut(font: Entry) {
  return font.title.toLowerCase().replace(/[- ]+(?:(?:italic|upright)[- ]+)?(?:vf|var|variable)$/, '')
}

function hasCoverage(candidate: Entry, font: Entry) {
  if (candidate.widthClass !== font.widthClass) return false
  if (candidate.version && font.version && candidate.version !== font.version) return false
  return !!font.ranges && candidate.ranges === font.ranges &&
    font.features.every(tag => candidate.features.includes(tag))
}

function sameAxes(a: Entry, b: Entry) {
  return Object.keys(a.axes).length === Object.keys(b.axes).length &&
    Object.entries(a.axes).every(([tag, axis]) => {
      const other = b.axes[tag]
      return other && axis.min === other.min && axis.default === other.default && axis.max === other.max
    })
}

function coversStatic(candidate: Entry, font: Entry) {
  if (!candidate.axes.wght || !font.weight || !font.slant || !candidate.slant) return false
  if (web(candidate) && !web(font)) return false
  const { wght, ital } = candidate.axes
  if (!ital && /\bitalic\b/i.test(candidate.title) && candidate.slant !== 'italic') return false
  if (!ital && /\bupright\b/i.test(candidate.title) && candidate.slant !== 'normal') return false
  if (font.weight < wght.min || font.weight > wght.max) return false
  if (ital && font.slant !== 'oblique') {
    const target = font.slant === 'italic' ? 1 : 0
    if (target < ital.min || target > ital.max) return false
  } else if (font.slant !== candidate.slant) return false
  // Do not assume a named alternate, width or optical cut is a weight.
  const style = font.style || font.subfamily
  return !!style && /^(?:(?:extra|ultra|semi|demi)?(?:light|bold|black)|thin|regular|normal|book|medium|heavy|roman)?(?:italic|upright)?$/i
    .test(style.replace(/[ -]/g, '')) && hasCoverage(candidate, font)
}

export function visibleFiles(styles: Entry[]) {
  const cuts = new Map<string, Entry[]>()
  for (const font of styles) {
    const key = cut(font)
    if (!cuts.has(key)) cuts.set(key, [])
    cuts.get(key)!.push(font)
  }
  const hidden = new Set<Entry>()
  for (const group of cuts.values()) {
    if (group.length < 2) continue
    const desktop = group.filter(font => !web(font))
    for (const font of group) {
      if (web(font) && font.weight && font.slant && (font.style || font.subfamily) &&
        desktop.some(other => other.weight === font.weight && other.slant === font.slant &&
          (other.style || other.subfamily) === (font.style || font.subfamily) &&
          sameAxes(other, font) && hasCoverage(other, font))) hidden.add(font)
    }
    const variables = group.filter(font => !hidden.has(font) && variable(font))
    for (const font of group) {
      if (!variable(font) && variables.some(other => coversStatic(other, font))) hidden.add(font)
    }
  }
  return styles.filter(font => !hidden.has(font))
}
