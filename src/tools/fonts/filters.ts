import { tags as personalTags } from './tags'
import type { Entry } from './model'

export const filters = [...personalTags, 'Sans', 'Serif', 'Mono', 'Slab', 'Cyrillic', 'Small caps', 'Oldstyle', 'Tabular', 'Examples', 'Untagged'] as const
export type Filter = typeof filters[number]

// Require the basic А–Я and а–я alphabets, not just punctuation or a few shared letters.
function hasCyrillic(ranges: string) {
  for (const [, start, end] of ranges.matchAll(/U\+([0-9A-F]+)–([0-9A-F]+)/g)) {
    if (parseInt(start, 16) <= 0x410 && parseInt(end, 16) >= 0x44f) return true
  }
  return false
}

// Use only known family names if the font has no OS/2 classification.
function fallbackCategory(title: string) {
  const name = title.replace(/(?:[ -]+(?:display|text|variable|vf|var|pro|std|trial|lcgv?|cyr?|fine|condensed|wide|narrow|breit|schmal))+$/i, '')
  if (/^(Inter|Geist|Druk|Söhne|Futura New|GT America)$/i.test(name)) return 'Sans'
  if (/^(GT Alpina|Tiempos|Financier|Gimlet|Spectral|Warbler|Scotch Modern|Scotch Micro)$/i.test(name)) return 'Serif'
}

export function traits(font: Entry) {
  const name = [font.title, font.family, font.preferred, font.subfamily, font.style].join(' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2').replaceAll('_', ' ')
  const tags = new Set<Filter>()
  if (hasCyrillic(font.ranges)) tags.add('Cyrillic')
  if (font.features.includes('smcp') || /^Spectral SC$/i.test(font.title)) tags.add('Small caps')
  if (font.features.includes('onum')) tags.add('Oldstyle')
  if (font.features.includes('tnum')) tags.add('Tabular')
  if (font.classification?.mono || font.geometry?.mono || /\b(mono|monospace|monospaced)\b/i.test(name)) tags.add('Mono')
  if (font.classification?.slab || /\b(slab|egyptian)\b/i.test(name)) {
    tags.add('Slab')
    tags.add('Serif')
  } else if (/\b(sans|grotesk|grotesque)\b/i.test(name)) tags.add('Sans')
  else if (/\bserif\b/i.test(name)) tags.add('Serif')
  else {
    const category = font.classification?.category ?? fallbackCategory(font.title) ?? font.geometry?.category
    if (category) tags.add(category)
  }
  return tags
}
