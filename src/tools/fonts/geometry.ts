import type { Font, Path } from 'fontkit'

// Sample the control polygon at two heights. Only compare simple, isolated stems.
function widths(path: Path, fraction: number, stems: number) {
  const y = path.bbox.minY + path.bbox.height * fraction
  const hits: number[] = []
  let start: number[] = []
  let x0 = 0, y0 = 0
  for (const { command, args } of path.commands) {
    if (command === 'moveTo') {
      start = args
      x0 = args[0]
      y0 = args[1]
      continue
    }
    const points = command === 'closePath' ? start : args
    for (let i = 0; i < points.length; i += 2) {
      const x = points[i], endY = points[i+1]
      if ((y0 > y) !== (endY > y)) hits.push(x0 + (x-x0) * (y-y0) / (endY-y0))
      x0 = x
      y0 = endY
    }
  }
  if (hits.length !== stems * 2) return []
  hits.sort((a,b) => a-b)
  return Array.from({ length: stems }, (_, i) => hits[2*i+1] - hits[2*i])
}

function terminal(path: Path, stems: number) {
  const foot = widths(path, 0.015, stems)
  const shaft = widths(path, 0.24, stems)
  if (!foot.length || !shaft.length || shaft.some(w => w < 0.015 * path.bbox.height)) return
  const ratios = foot.map((width, i) => width / shaft[i])
  if (ratios.every(r => r >= 1.4 && r <= 10)) return 'Serif'
  if (ratios.every(r => r >= 0.90 && r <= 1.10)) return 'Sans'
}

export type Geometry = { mono: boolean; category?: 'Serif' | 'Sans' }

export function inspectGeometry(font: Font, checkSerifs = true) {
  const metrics: Geometry = { mono: false }
  // An inaccessible outline must not prevent metadata indexing.
  try {
    const codes = Array.from('iWmIl1.0', char => char.charCodeAt(0))
    if (codes.every(code => font.hasGlyphForCodePoint(code))) {
      const advances = codes.map(code => font.glyphForCodePoint(code).advanceWidth)
      metrics.mono = advances[0] > 0 && advances.every(width => width === advances[0])
    }
    if (!checkSerifs) return metrics
    const votes: ('Serif' | 'Sans')[] = []
    for (const char of 'HTF') {
      const code = char.charCodeAt(0)
      if (!font.hasGlyphForCodePoint(code)) continue
      const glyph = font.glyphForCodePoint(code)
      if (glyph.path.commands.length > 200 || glyph.path.bbox.height < font.unitsPerEm * 0.4) continue
      const vote = terminal(glyph.path, char === 'H' ? 2 : 1)
      if (vote) votes.push(vote)
    }
    if (votes.length >= 2 && new Set(votes).size === 1) metrics.category = votes[0]
  } catch {
    // Some fonts provide metrics without usable vector outlines.
  }
  return metrics
}
