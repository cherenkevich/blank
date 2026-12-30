import { memo, useMemo } from 'react'
import { Subheading } from '../../components/Subheading/Subheading'
import { usePreview } from './loading'
import type { Entry } from './model'

const scripts = [
  'Latin', 'Cyrillic', 'Greek', 'Armenian', 'Georgian', 'Hebrew', 'Arabic', 'Syriac',
  'Devanagari', 'Bengali', 'Gujarati', 'Gurmukhi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam',
  'Thai', 'Lao', 'Khmer', 'Myanmar', 'Tibetan', 'Ethiopic', 'Hiragana', 'Katakana', 'Hangul', 'Han',
]
const categories: [string, RegExp][] = [
  ['Numbers', /\p{N}/u], ['Punctuation', /\p{P}/u], ['Currency', /\p{Sc}/u],
  ['Math', /\p{Sm}/u], ['Symbols', /\p{S}/u], ['Marks', /\p{M}/u], ['Private use', /\p{Co}/u],
]
const groups = new Map<string, RegExp>([
  ...scripts.map((name): [string, RegExp] => [name, new RegExp(`\\p{Script=${name}}`, 'u')]),
  ['Other letters', /\p{L}/u], ...categories,
])

function characters(ranges: string) {
  const buckets = new Map<string, string[]>()
  for (const [, start, end = start] of ranges.matchAll(/U\+([0-9A-F]+)(?:–([0-9A-F]+))?/g)) {
    const last = parseInt(end, 16)
    for (let point = parseInt(start, 16); point <= last; point++) {
      const char = String.fromCodePoint(point)
      if (/[\p{Default_Ignorable_Code_Point}\p{Z}\p{Cc}\p{Cf}\p{Cs}\p{Cn}]/u.test(char)) continue
      const candidates = /\p{L}/u.test(char) ? groups : categories
      for (const [name, pattern] of candidates) {
        if (!pattern.test(char)) continue
        if (!buckets.has(name)) buckets.set(name, [])
        buckets.get(name)!.push(char)
        break
      }
    }
  }
  return [...groups.keys()].flatMap(name => {
    const chars = buckets.get(name)
    return chars ? [{ name, chars }] : []
  })
}

export const CharacterGrid = memo(function CharacterGrid({ item }: { item: Entry }) {
  const { family } = usePreview(item, 'eager')
  const sections = useMemo(() => characters(item.ranges), [item.ranges])
  if (!family) return null
  return <section className="fp-characters" aria-label="Character set">
    {sections.map(({ name, chars }) => <section key={name}>
      <Subheading as="h3">{name}</Subheading>
      <div className="fp-character-grid" style={{ fontFamily: family, fontStyle: item.slant }}>
        {chars.map(char => <span key={char} title={'U+' + char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}>
          {name === 'Marks' ? '◌' + char : char}
        </span>)}
      </div>
    </section>)}
  </section>
})
