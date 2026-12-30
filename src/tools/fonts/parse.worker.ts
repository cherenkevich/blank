import { create } from 'fontkit'
import { inspectGeometry } from './geometry'
import type { Axis, Metadata } from './model'

// fontkit exposes these optional OpenType tables outside its public typings.
function variantNames(font: unknown) {
  const { GSUB, name } = font as {
    GSUB?: { featureList?: { tag: string; feature?: { featureParams?: { nameID: number } } }[] }
    name?: { records?: { fontFeatures?: Record<number, Record<string, string>> } }
  }
  const labels: Record<string, string> = {}
  for (const record of GSUB?.featureList ?? []) {
    if (!/^(ss|cv)\d{2}$/.test(record.tag)) continue
    const id = record.feature?.featureParams?.nameID
    const translations = id && name?.records?.fontFeatures?.[id]
    if (!translations) continue
    const label = translations.en || Object.values(translations)[0]
    if (typeof label === 'string' && label.trim()) labels[record.tag] = label.trim()
  }
  return labels
}

function coverage(points: number[]) {
  const hex = (n: number) => n.toString(16).toUpperCase().padStart(4,'0')
  const runs = []
  for (let i = 0; i < points.length; i++) {
    const start = points[i]
    while (points[i+1] === points[i]+1) i++
    runs.push('U+' + hex(start) + (points[i] === start ? '' : '–' + hex(points[i])))
  }
  return runs.join(', ')
}

self.onmessage = ({ data: { buffer, id } }: MessageEvent<{ buffer: ArrayBuffer; id: string }>) => {
  try {
    const bytes = new Uint8Array(buffer)
    const font = create(bytes)
    if (!('numGlyphs' in font) || !font.numGlyphs) throw Error()
    const name = (key: string) => font.getName(key)?.trim() || null
    const os = font['OS/2']
    const flags = os?.fsSelection
    const familyClass = (os?.sFamilyClass ?? 0) >> 8
    const [kind, serif, , proportion] = os?.panose ?? []
    const post = (font as { post?: { isFixedPitch?: number } }).post
    const classification: Metadata['classification'] = {
      mono: !!post?.isFixedPitch || (kind === 2 && proportion === 9),
    }
    // OS/2 Clarendon and slab serifs.
    if (familyClass === 4 || familyClass === 5) classification.slab = true
    if (familyClass === 8) classification.category = 'Sans'
    else if ([1, 2, 3, 4, 5, 7].includes(familyClass)) classification.category = 'Serif'
    else if (kind === 2 && serif >= 2 && serif <= 15) classification.category = serif <= 10 ? 'Serif' : 'Sans'
    const signature = String.fromCharCode(...bytes.slice(0,4))
    const result: Metadata = {
      geometry: inspectGeometry(font, !classification.category && (!kind || kind === 2) && familyClass < 9),
      id, classification, featureNames: variantNames(font),
      family: name('fontFamily'), preferred: name('preferredFamily'),
      subfamily: name('fontSubfamily'), style: name('preferredSubfamily'),
      manufacturer: name('manufacturer'), designer: name('designer'), version: name('version'),
      widthClass: os?.usWidthClass || null,
      weight: os?.usWeightClass || undefined,
      slant: flags ? flags.italic ? 'italic' : flags.oblique ? 'oblique' : 'normal' : undefined,
      axes: font.variationAxes as Record<string, Axis>, features: font.availableFeatures.slice().sort(),
      glyphs: font.numGlyphs, ranges: coverage(font.characterSet),
      format: signature === 'wOF2' ? 'WOFF2' : signature === 'wOFF' ? 'WOFF' : signature === 'OTTO' ? 'OTF' : 'TTF',
    }
    self.postMessage(result)
  } catch {
    self.postMessage(null)
  }
}
