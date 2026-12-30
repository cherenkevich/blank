import { familyRules, foundries } from './foundries.ts'

// Only match registered names. Never strip words from unknown foundries.
function key(name: string) {
  return name.normalize('NFKC').toLowerCase()
    .replace(/\b(?:and|copyright)\b|\sи\s/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
}

const lookup = new Map<string, typeof foundries[number]>()
for (const foundry of foundries) {
  for (const name of [foundry.name, ...foundry.aliases]) lookup.set(key(name), foundry)
}

const scoped = new Map(familyRules.map(rule => [key(rule.source), rule]))

export function resolveFoundry(name: string, title = '') {
  const rule = scoped.get(key(name))
  if (rule && rule.families.some(prefix => (title.toLowerCase() + ' ').startsWith(prefix.toLowerCase() + ' '))) {
    const foundry = foundries.find(entry => entry.id === rule.id)
    if (foundry) return foundry
  }
  return lookup.get(key(name)) ?? { id: name.toLowerCase(), name, aliases: [] }
}
