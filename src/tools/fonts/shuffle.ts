import type { library } from './model'

type Groups = ReturnType<typeof library>
type Family = Groups[number][number]

// This key affects position only. Keep individual families, bookmarks and filters intact.
function companionKey(title: string) {
  const name = title.toLowerCase().replace(/[- ]+(?:pro|std|pe)$/, '')
  return name.replace(/[- ]+(?:sans(?:[- ]+mono)?|serif(?: [ab])?|(?:semi[- ]?)?mono|slab|grotesk|grotesque|pixel|typewriter)$/, '')
}

// Shuffle the full library before filtering so narrowing the results keeps their order.
export function shuffleRanks(groups: Groups, seed: number) {
  const blocks: Family[][] = []
  for (const group of groups) {
    const companions = new Map<string, Family[]>()
    for (const family of group) {
      const key = companionKey(family.title)
      const block = companions.get(key) ?? []
      block.push(family)
      companions.set(key, block)
    }
    blocks.push(...companions.values())
  }
  // Seeded Fisher–Yates. Only the seed needs to travel in the URL.
  for (let i = blocks.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor(seed / 2 ** 32 * (i + 1))
    const current = blocks[i]
    blocks[i] = blocks[j]
    blocks[j] = current
  }
  return new Map(blocks.flat().map((family, index) => [family, index]))
}

export function nextShuffle(groups: Groups, candidates: Family[], previous: number) {
  function first(seed: number) {
    if (!seed) return candidates[0]
    const ranks = shuffleRanks(groups, seed)
    return candidates.reduce((a, b) => ranks.get(a)! < ranks.get(b)! ? a : b)
  }
  let seed = Math.floor(Math.random() * 0xffffffff) + 1
  if (candidates.length < 2) return seed
  const last = first(previous)
  // Limit retries when all the results belong to a single companion group.
  for (let i = 0; i < 12 && first(seed) === last; i++) {
    seed = Math.floor(Math.random() * 0xffffffff) + 1
  }
  return seed
}
