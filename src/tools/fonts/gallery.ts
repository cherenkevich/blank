import type { library } from './model'
import contrast from './catalog/contrast-examples.json'

export type Picture = { path: string; file: File }
export type GalleryPicture = Picture | { path: string; url: string; alt: string; source: string }

export function pictures(files: File[]): Picture[] {
  return files.filter(file => file.webkitRelativePath && !file.name.startsWith('.') &&
    /\.(png|jpe?g|gif|webp|avif)$/i.test(file.name) && !file.webkitRelativePath.includes('/__MACOSX/'))
    .map(file => ({ path: file.webkitRelativePath, file }))
    .sort((a, b) => a.path.localeCompare(b.path, 'en', { numeric: true }))
}

type Family = ReturnType<typeof library>[number][number]
const normalize = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')

export function galleries(groups: Family[][], images: Picture[]) {
  const result = new Map<Family, GalleryPicture[]>()
  for (const family of groups.flat()) {
    if (family.foundry.id !== 'llc contrast foundry (llc cofo)') continue
    const names = [family.title, ...family.names, ...family.originals].map(normalize)
    const entries = Object.entries(contrast).filter(([slug]) => {
      const key = normalize(slug)
      return names.some(name => name === key || (key === 'cofopeshka' && name.startsWith('cofopeshkavariable')))
    })
    const remote = entries.flatMap(([, entry]) => entry.images.map(image => ({
      path: image.url, ...image, source: entry.source,
    })))
    if (remote.length) result.set(family, remote)
  }
  const folders = new Map<string, Set<Family>>()
  for (const family of groups.flat()) {
    for (const style of family.styles) {
      let dir = style.path
      while (dir.includes('/')) {
        dir = dir.slice(0, dir.lastIndexOf('/'))
        if (!folders.has(dir)) folders.set(dir, new Set())
        folders.get(dir)!.add(family)
      }
    }
  }
  for (const image of images) {
    let dir = image.path
    while (dir.includes('/')) {
      dir = dir.slice(0, dir.lastIndexOf('/'))
      const candidates = folders.get(dir)
      if (!candidates) continue
      // Shared collections can have parallel font and promotional image folders.
      const parts = image.path.slice(dir.length + 1).split('/').map(normalize)
      const matches = candidates.size === 1 ? [...candidates] : [...candidates].filter(family =>
        [family.title, ...family.names].some(name => parts.includes(normalize(name))))
      if (matches.length === 1) {
        const family = matches[0]
        if (!result.has(family)) result.set(family, [])
        result.get(family)!.push(image)
      }
      break
    }
  }
  return result
}
