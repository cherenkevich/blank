import { create, type Font } from 'fontkit'

type Settings = Record<string, boolean>
type Run = { text: string; defaults: Settings }
let font: Font

// Map GSUB coverage and ligature components back to text, including rare characters.
function substitutionInputs(tags: string[]) {
  type Coverage = { glyphs?: number[]; rangeRecords?: { start: number; end: number }[] }
  type Table = { coverage: Coverage; ligatureSets?: { get(i: number): { components: number[] }[] } }
  const { GSUB } = font as unknown as { GSUB?: {
    featureList: { tag: string; feature: { lookupListIndexes: number[] } }[]
    lookupList: { get(i: number): { subTables: Table[] } }
  } }
  const result = new Map<string, Set<string>>()
  if (!GSUB) return result
  const chars = new Map<number, string>()
  for (const point of font.characterSet) {
    if (point < 33 || point > 0xffff || /[\p{C}\p{M}\p{Z}]/u.test(String.fromCodePoint(point))) continue
    const id = font.glyphForCodePoint(point).id
    if (!chars.has(id)) chars.set(id, String.fromCodePoint(point))
  }
  for (const { tag, feature } of GSUB.featureList) {
    if (!tags.includes(tag)) continue
    const inputs = result.get(tag) ?? new Set<string>()
    result.set(tag, inputs)
    for (const index of feature.lookupListIndexes) {
      for (const table of GSUB.lookupList.get(index).subTables) {
        if (!table.coverage) continue
        const ids = table.coverage.glyphs ?? table.coverage.rangeRecords?.flatMap(({ start, end }) =>
          Array.from({ length: end - start + 1 }, (_, i) => start + i)) ?? []
        for (let i = 0; i < ids.length && inputs.size < 64; i++) {
          if (!table.ligatureSets) {
            const char = chars.get(ids[i])
            if (char) inputs.add(char)
            continue
          }
          for (const { components } of table.ligatureSets.get(i)) {
            const letters = [ids[i], ...components].map(id => chars.get(id))
            if (letters.every(Boolean)) inputs.add(letters.join(''))
          }
        }
      }
    }
  }
  return result
}

// Compare the GSUB output at source offsets, so a ligature highlights its entire input.
function glyphs(text: string, settings: Settings) {
  const ids: number[] = []
  for (const glyph of font.layout(text, { ...settings }).glyphs) {
    for (const point of glyph.codePoints) {
      ids.push(glyph.id)
      if (point > 0xffff) ids.push(glyph.id)
    }
  }
  return ids
}

function changes(text: string, before: number[], after: number[]) {
  const ranges: [number, number][] = []
  if (before.length !== text.length || after.length !== text.length) return ranges
  for (let i = 0; i < text.length; i++) {
    if (before[i] === after[i]) continue
    const last = ranges.at(-1)
    if (last && last[1] === i) last[1]++
    else ranges.push([i, i + 1])
  }
  return ranges
}

function samples(tags: string[]) {
  let inputs = new Map<string, Set<string>>()
  try { inputs = substitutionInputs(tags) } catch { /* Unsupported lookup formats still use shaping probes. */ }
  const probes = [
    'agijyftesrklmnopqbcduvhwxzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&@?!$€£%#“”‘’.,:;()[]+-=→*/',
    'ДЛЖКЯФБГЕЁЗИЙМНОПРСТУХЦЧШЩЪЫЬЭЮАдлжкяфбвгеёзиймнопрстухцчшщъыьэюа',
    'αβγδεζηθικλμνξοπρστυφχψω',
  ].map(chars => [...chars].filter(c => font.hasGlyphForCodePoint(c.codePointAt(0)!)).join(' ')).filter(Boolean)
  const base = probes.map(text => glyphs(text, {}))
  const labels: Record<string, string> = {}
  for (const tag of tags) {
    try {
      const flags = { [tag]: true }
      const chars: string[] = []
      for (let i = 0; i < probes.length && chars.length < 3; i++) {
        const text = probes[i]
        for (const [start, end] of changes(text, base[i], glyphs(text, flags))) {
          // Some fonts substitute spaces too, merging the entire probe into one range.
          for (const char of text.slice(start, end)) {
            if (char === ' ' || chars.includes(char)) continue
            if (changes(char, glyphs(char, {}), glyphs(char, flags)).length) chars.push(char)
            if (chars.length === 3) break
          }
          if (chars.length === 3) break
        }
      }
      if (chars.length) {
        labels[tag] = chars.join('')
        continue
      }
      const sequences = ['st', 'ct', 'ffi', 'Th', 'ff', 'fi', 'fl', '->', '=>', '1/2', '00', 'Aa', 'Q.',
        ...[...(inputs.get(tag) ?? [])].sort((a, b) => a.length - b.length)]
      for (const text of sequences) {
        if (changes(text, glyphs(text, {}), glyphs(text, flags)).length) {
          labels[tag] = text
          break
        }
      }
    } catch { /* Keep the tag usable if the font cannot shape this example. */ }
  }
  return labels
}

self.onmessage = ({ data }) => {
  if (data.buffer) {
    try {
      const parsed = create(new Uint8Array(data.buffer))
      if (!('numGlyphs' in parsed)) throw Error()
      font = parsed
      if (data.tags) self.postMessage({ labels: samples(data.tags) })
    } catch { self.postMessage({ failed: true }) }
    return
  }
  const ranges = data.runs.map(({ text, defaults }: Run) => {
    try {
      return changes(text, glyphs(text, { ...defaults, ...data.before }), glyphs(text, { ...defaults, ...data.after }))
    } catch { return [] }
  })
  self.postMessage({ ranges, request: data.request })
}
