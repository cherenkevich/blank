import type { Entry } from './model'

// Relative order only. Point ranges vary between foundries.
const optical: Record<string, number> = {
  micro: 1, piccolo: 1, caption: 2, smtext: 3, smalltext: 3, text: 4,
  subhead: 5, subheading: 5, deck: 5, headline: 6, display: 7,
  titling: 7, banner: 8, grande: 8, poster: 9,
}

// Width class 5 is also used as a placeholder by some non-normal cuts.
const widthHints: Record<string, number> = {
  skyline: 0.5, xxcondensed: 1, ultracondensed: 1, xcompressed: 1,
  compressed: 2, xcondensed: 2.5, extracondensed: 2.5, condensed: 3,
  narrow: 4, schmal: 4, compact: 4, semicondensed: 4.5, normal: 5,
  semiwide: 5.5, semiexpanded: 5.5, wide: 6, breit: 6, extrawide: 6.5,
  ultrawide: 6.75, extended: 7, extraextended: 7.5, ultraextended: 8,
  expanded: 8, xexpanded: 9,
}

type Cut = { name: string; item: Pick<Entry, 'widthClass'> }

function rank(title: string, { name, item }: Cut) {
  const full = name.toLowerCase()
  if (full === title) return { size: -3, width: 0, hint: 0 }
  if (full === title + ' pro') return { size: -2, width: 0, hint: 0 }
  // Prefer the plain Text cut, including names like Guardian Text Egyptian.
  if (full.replace(/(?:^|[ -])text(?=$|[ -])/, '').trim() === title && full !== title) {
    return { size: -1, width: 0, hint: 0 }
  }
  const variant = full.startsWith(title + ' ') ? full.slice(title.length + 1) : full
  const words = variant.replaceAll('-', ' ').replace(/\bsmall text\b/g, 'smalltext').split(/\s+/)
  const size = words.map(word => optical[word]).find(value => typeof value === 'number')
  const widthName = words.filter(word => !Object.hasOwn(optical, word)).join('')
  const hint = widthHints[widthName]
  if (!size && !hint) return { size: 11, width: 0, hint: 0 }
  const width = item.widthClass && item.widthClass !== 5 ? item.widthClass : hint ?? 5
  return { size: size ?? 10, width, hint: hint ?? 5 }
}

export function orderCuts<T extends Cut>(title: string, cuts: T[]): T[] {
  const family = title.toLowerCase()
  return cuts.map(cut => ({ cut, ...rank(family, cut) }))
    .sort((a, b) => a.size - b.size || a.width - b.width || a.hint - b.hint ||
      a.cut.name.localeCompare(b.cut.name, 'en', { numeric: true }))
    .map(({ cut }) => cut)
}

// A cut can follow the family name or sit between its words.
export function cutLabels(title: string, names: string[]) {
  const words = title.toLowerCase().split(/[\s-]+/)
  const labels = names.map(name => {
    const parts = [...name.matchAll(/[^\s-]+/g)]
    const extra = parts.length - words.length
    if (extra <= 0) return name
    for (let split = words.length; split > 0; split--) {
      if (words.every((word, i) => parts[i < split ? i : i + extra][0].toLowerCase() === word)) {
        const last = parts[split + extra - 1]
        return name.slice(parts[split].index, last.index + last[0].length)
      }
    }
    return name
  })
  // Different full names can yield the same short label.
  return new Set(labels.map(label => label.toLowerCase())).size === labels.length ? labels : names
}
