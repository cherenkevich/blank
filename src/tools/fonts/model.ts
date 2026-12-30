import { resolveFoundry } from './catalog/index.ts'
import type { Geometry } from './geometry'
import { visibleFiles } from './variants.ts'

export type Axis = { name: string; min: number; max: number; default: number }
export type Metadata = {
  id: string
  family: string | null
  preferred: string | null
  subfamily: string | null
  style: string | null
  manufacturer: string | null
  designer: string | null
  version: string | null
  weight?: number
  widthClass?: number | null
  slant?: 'italic' | 'normal' | 'oblique'
  axes: Record<string, Axis>
  features: string[]
  featureNames?: Record<string, string>
  geometry?: Geometry
  classification?: { mono: boolean; slab?: boolean; category?: 'Serif' | 'Sans' }
  glyphs: number
  ranges: string
  format: string
}
export type Entry = Metadata & { file?: File; size: number; path: string; group: string; title: string }
export function entry(file: File, data: Metadata): Entry {
  const path = file.webkitRelativePath || file.name
  const dirs = path.split('/').slice(0, -1).filter(d => !/^(otf|ttf|woff2?|webfonts?|desktop|static|variable)$/i.test(d))
  const title = data.preferred || data.family || dirs.at(-1) || file.name
  const parent = dirs.at(-1)
  const group = data.manufacturer || (parent && !title.toLowerCase().includes(parent.toLowerCase()) && (data.family || data.preferred)
    ? parent : dirs.at(-2)) || 'Unknown foundry'
  return { ...data, path, file, size: file.size, title, group }
}
export const label = (item: Entry) => item.style || item.subfamily || item.path.split('/').at(-1)!
export const weight = (item: Entry) => item.axes.wght?.default ?? item.weight ?? 400
// Remove standalone catalog annotations only. Keep the original names for search and bookmarks.
const annotation = /(^|[\s_-]+)[([]?(?:latin[\s_-]+cyrillic[\s_-]+greek|lcgv|lcg|lc|cy|cyr|kyr|cyrillic|кир|кириллица|non[\s-]?commercial|trial)[)\]]?(?=$|[\s_-])/giu

function displayName(title: string) {
  return title.replace(annotation, '')
    .replace(/^[\s_-]+|[\s_-]+$/g, '') || title
}

const edition = /(?:[\s_-]+[([]?(?:pro|std)[)\]]?)+$/i
const modifier = /[\s-]+(?:(?:(?:semi|extra|ultra|x{1,2})[\s-]*)?(?:cond|condensed|compressed|expanded|extended|narrow|wide)(?:[\s-]+super)?|breit|schmal|fine|semibold|compact|normal|banner|deck|display|headline|grande|piccolo|subhead|subheading|titling|micro|text|caption|poster|(?:(?:italic|upright)[\s-]+)?(?:vf|var|variable))$/i

function baseName(title: string): string {
  const suffix = title.match(edition)?.[0]
  if (suffix) return baseName(title.slice(0, -suffix.length)) + suffix
  // These names are specific to their collections, not general suffixes.
  if (/^Attila Sans (?:Classic|Sharp|Uniform) Basic$/i.test(title)) return 'Attila Sans'
  if (/^Scotch Micro$/i.test(title)) return 'Scotch Modern'
  if (/^Spectral SC$/i.test(title)) return 'Spectral'
  // Some families put the optical size before the design name (Guardian Text Egyptian).
  let base = title.replace(/[\s-]+(?:text|headline|display)(?=[\s-]+(?:egyptian|sans|serif|mono|grotesk)\b)/gi, '')
  while (modifier.test(base)) base = base.replace(modifier, '')
  return base || title
}

// Some files share name ID 16 across designs but distinguish them in ID 1.
function navigationName(item: Entry) {
  const title = displayName(item.title)
  if (!item.preferred || !item.family) return item.title
  const suffix = title.match(edition)?.[0] ?? ''
  const root = baseName(title.replace(edition, ''))
  const legacy = displayName(item.family)
  if (!legacy.toLowerCase().startsWith(root.toLowerCase())) return item.title
  const branch = legacy.slice(root.length).match(/^[\s-]+((?:sans[\s-]+)?(?:semi[\s-]?)?mono|sans|serif)(?=$|[\s-])/i)
  return branch ? root + ' ' + branch[1] + suffix : item.title
}

type Family = { foundry: ReturnType<typeof resolveFoundry>; sources: Set<string>; title: string; names: string[]; originals: string[]; styles: Entry[] }

export function library(items: Entry[]): Family[][] {
  const groups = new Map<string, Map<string, Family>>()
  const sorted = [...items].sort((a,b) => a.group.localeCompare(b.group) || a.title.localeCompare(b.title) || weight(a)-weight(b))
  for (const item of sorted) {
    const foundry = resolveFoundry(item.group, item.title)
    const group = foundry.id
    const original = navigationName(item)
    const name = displayName(original)
    const base = group === 'unknown foundry' ? name : baseName(name)
    const key = base.toLowerCase()
    if (!groups.has(group)) groups.set(group, new Map())
    const families = groups.get(group)!
    if (!families.has(key)) families.set(key, { foundry, sources: new Set(), title: base, names: [], originals: [], styles: [] })
    const family = families.get(key)!
    family.sources.add(item.group)
    if (!family.originals.includes(original)) {
      family.originals.push(original)
      if (!family.names.some(other => other.toLowerCase() === name.toLowerCase())) family.names.push(name)
    }
    family.styles.push(item)
  }
  return [...groups.values()].map(group => {
    const families = [...group.values()]
    for (const family of families) {
      if (family.styles[0].group.toLowerCase() !== 'unknown foundry') {
        family.styles = visibleFiles(family.styles)
      }
      family.names.sort((a, b) => a.localeCompare(b))
      // A suffix alone is insufficient evidence to rename a standalone family.
      if (family.names.length === 1) family.title = family.names[0]
    }
    return families.sort((a,b) => a.title.localeCompare(b.title))
  }).sort((a, b) => a[0].foundry.name.localeCompare(b[0].foundry.name))
}

// ID 16 can cover several designs. Use the part of ID 17 that also
// occurs in the legacy family (ID 1), independent of weight and slant.
const styleWords = /(?:^|[\s-])(?:(?:semi|demi|extra|ultra|x)?[ -]?(?:light|bold|black)|regular|normal|book|roman|upright|italic|oblique|slanted|backslant|reclined|hairline|hair|thin|medium|heavy|super|demi|fat|dark|variable|vf|rg|md|x?bd|bl|x?lt|th|ult)(?=$|[\s-])/gi
const widths: Record<string, string> = {
  cn: 'Condensed', nr: 'Narrow', std: '', wd: 'Wide', swd: 'Semi Wide', xwd: 'Extra Wide', uwd: 'Ultra Wide',
}

function subfamilyDesign(font: Entry) {
  if (!font.preferred || !font.family || !font.style) return ''
  const root = font.preferred.toLowerCase() + ' '
  if (!font.family.toLowerCase().startsWith(root)) return ''
  const style = weight(font) < 300 ? font.style.replace(/\b(?:fine|lazer)\b/gi, '') : font.style
  const design = style.replace(styleWords, '').trim()
  if (!design || /^(?:G?\d+|No\.? \d+|Ornaments|Fill|Shade (Left|Right))$/i.test(design)) return ''
  const legacy = font.family.slice(root.length).toLowerCase()
  if (!(legacy + ' ').startsWith(design.toLowerCase() + ' ')) return ''
  return widths[design.toLowerCase()] ?? design
}

// A second design at the same weight and slant distinguishes names like
// "Round Shine" from a foundry’s own names for weights.
function designNames(styles: Entry[]) {
  const designs = styles.map(subfamilyDesign)
  const groups = new Map<string, Set<string>>()
  const widthClasses = new Map<string, Set<number>>()
  const confirmed = new Set<string>()
  const keys = styles.map((font, i) => {
    if (font.widthClass) {
      if (!widthClasses.has(font.title)) widthClasses.set(font.title, new Set())
      widthClasses.get(font.title)!.add(font.widthClass)
    }
    const key = JSON.stringify([font.title, weight(font), font.slant])
    if (!groups.has(key)) groups.set(key, new Set())
    groups.get(key)!.add(designs[i])
    return key
  })
  // Once confirmed, keep the same name for all weights and italics.
  styles.forEach((font, i) => {
    // Different widths can also be present in a partial set with no matching weights.
    if (groups.get(keys[i])!.size > 1 || (widthClasses.get(font.title)?.size ?? 0) > 1) {
      confirmed.add(font.title + ':' + designs[i])
    }
  })
  return styles.map((font, i) => {
    const design = designs[i]
    if (!design || !confirmed.has(font.title + ':' + design)) return ''
    // Prefer a spelled-out width when both naming conventions are installed.
    if (font.widthClass && font.widthClass !== 5 && /^(?:Narrow|Semi Wide)$/.test(design)) {
      const match = styles.find(other => other.widthClass === font.widthClass &&
        other.title.toLowerCase().startsWith(font.title.toLowerCase() + ' ') &&
        /^(?:semi)?(?:condensed|expanded)$/i.test(other.title.slice(font.title.length + 1)))
      if (match) return match.title.slice(font.title.length + 1)
    }
    return design
  })
}

// Keep optical sizes and widths, even when navigation groups them together.
export function previewCuts(styles: Entry[]) {
  const preferred = readingStyle(styles)
  const cuts = new Map<string, { name: string; styles: Entry[] }>()
  const designs = designNames(styles)
  for (const [i, font] of styles.entries()) {
    const title = displayName(font.title) + (designs[i] ? ' ' + designs[i] : '')
    const name = title
      .replace(/(?:[\s-]+(?:vf|var|variable|upright|italic|oblique|roman|regular|normal|thin|book|medium|heavy|super|(?:(?:semi|demi|extra|ultra)[\s-]?)?(?:bold|light|black)))+$/i, '')
      .replace(/[\s-]+cond$/i, ' Condensed') || title
    const key = name.toLowerCase()
    if (!cuts.has(key)) cuts.set(key, { name, styles: [] })
    cuts.get(key)!.styles.push(font)
  }
  return [...cuts.values()].map(({ name, styles }) => ({
    name, item: readingStyle(styles), styles, primary: styles.includes(preferred),
  })).sort((a, b) => Number(b.primary) - Number(a.primary) || a.name.localeCompare(b.name))
}

export function displayWeights(styles: Entry[]) {
  return [400, 500, 700, 900].flatMap(value => {
    const matches = styles.filter(item => {
      const axis = item.axes.wght
      return axis ? axis.min <= value && value <= axis.max : item.weight === value
    })
    return [false, true].flatMap(italic => {
      const candidates = matches.filter(item => {
        const axis = item.axes.ital
        if (axis) return axis.min <= Number(italic) && Number(italic) <= axis.max
        return (item.slant ?? 'normal') === (italic ? 'italic' : 'normal')
      })
      if (!candidates.length) return []
      const item = readingStyle(candidates, value)
      return readingPenalty(item, [item.title, item.family, item.style, item.subfamily].join(' ')) ? [] : [{ value, item, italic }]
    })
  })
}

export function closest(styles: Entry[], requested: number) {
  function distance(item: Entry) {
    const axis = item.axes.wght
    const gap = axis ? Math.max(axis.min-requested, requested-axis.max, 0) : Math.abs(weight(item)-requested)
    return gap + (item.slant === 'normal' ? 0 : 2000)
  }
  return styles.reduce((best,item) => distance(item) < distance(best) ? item : best)
}


// Ornament fonts can map decorations to ASCII letters, so coverage alone is insufficient.
function readingPenalty(item: Entry, names: string) {
  const file = item.path?.split('/').pop() ?? ''
  if (/\b(?:ornaments?|orn|dingbats?|dings?|symbols?|decorations?|borders?|fleurons?|icons?|pictograms?|extras?)\b/i.test(names)
    || /(?:ornaments?|dingbats?|symbols?|decorations?|fleurons?|extras?)\d*\./i.test(file)) return 10000
  if (item.ranges && !Array.from(item.ranges.matchAll(/U\+([0-9A-F]+)–([0-9A-F]+)/g))
    .some(([, start, end]) => parseInt(start, 16) <= 0x61 && parseInt(end, 16) >= 0x7a)) return 5000
  return 0
}

// Reading samples need a body cut even when several files are all Regular.
export function readingStyle(styles: Entry[], requested = 400) {
  function distance(item: Entry) {
    const { wght, wdth, opsz } = item.axes
    const names = [item.title, item.family, item.style, item.subfamily].join(' ').replace(/[_-]/g, ' ')
    const weightGap = wght ? Math.max(wght.min - requested, requested - wght.max, 0) : Math.abs(weight(item) - requested)
    const namedWidth = /\b(?:(?:semi|extra|ultra|x{1,2})?(?:cond|condensed|compressed|expanded|extended|narrow|wide)|compact|breit|schmal)\b/i.test(names)
    const widthGap = wdth
      ? Math.max(wdth.min - 100, 100 - wdth.max, 0) / 12.5
      : Math.max(Math.abs((item.widthClass || 5) - 5), namedWidth ? 1 : 0)
    // 16 CSS pixels correspond to 12 points. Let the browser drive a usable opsz axis.
    const optical = opsz ? Math.min(200, 15 * Math.max(opsz.min - 12, 12 - opsz.max, 0))
      : /\btext\b/i.test(names) ? 0
      : /\b(banner|poster|titling|grande)\b/i.test(names) ? 200
      : /\b(display|headline|fine)\b/i.test(names) ? 160
      : /\b(deck|subhead|subheading|micro|caption|piccolo)\b/i.test(names) ? 80
      : 20
    const regular = /^(regular|roman|normal)$/i.test(item.style || item.subfamily || '')
    return readingPenalty(item, names) + (item.slant && item.slant !== 'normal' ? 2000 : 0)
      + weightGap + widthGap * 120 + optical + (regular ? 0 : 1)
  }
  return styles.reduce((best, item) => distance(item) < distance(best) ? item : best)
}
