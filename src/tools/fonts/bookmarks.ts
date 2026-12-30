import { resolveFoundry } from './catalog/index'

// Personal state stays in the current browser, outside the public catalog.
const bookmarkKey = 'blank.fonts.bookmarks'

export function readBookmarks(): Set<string> {
  try {
    const saved: string[] = JSON.parse(localStorage.getItem(bookmarkKey) ?? '[]')
    const result = new Set<string>()
    for (const key of saved) {
      const [source, family] = JSON.parse(key)
      result.add(JSON.stringify([resolveFoundry(source, family).id, family]))
    }
    return result
  } catch {
    return new Set()
  }
}

export function saveBookmarks(bookmarks: Set<string>) {
  localStorage.setItem(bookmarkKey, JSON.stringify([...bookmarks]))
}
