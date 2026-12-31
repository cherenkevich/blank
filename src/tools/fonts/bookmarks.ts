import { useEffect, useRef, useState } from 'react'
import { showToast } from '../../components/Toast/notifications'
import { resolveFoundry } from './catalog'

// Only guest favorites and unconfirmed edits stay on disk. A downloaded
// snapshot must never be merged back after another device removes a like.
const bookmarkKey = 'blank.fonts.bookmarks'
type Changes = { add: string[], remove: string[] }

function readChanges(): Changes {
  try {
    const saved = JSON.parse(localStorage.getItem(bookmarkKey) ?? '[]')
    if (!Array.isArray(saved)) return saved
    const add = saved.map(key => {
      const [source, family] = JSON.parse(key)
      return JSON.stringify([resolveFoundry(source, family).id, family])
    })
    return { add, remove: [] }
  } catch {
    return { add: [], remove: [] }
  }
}

function applyChanges(keys: Iterable<string>, changes: Changes) {
  const result = new Set(keys)
  for (const key of changes.add) result.add(key)
  for (const key of changes.remove) result.delete(key)
  return result
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(() => new Set(readChanges().add))
  const signedIn = useRef<boolean | null>(null)
  const running = useRef(false)
  const dirty = useRef(false)

  async function sync() {
    if (import.meta.env.DEV) return
    dirty.current = true
    if (running.current) return
    running.current = true
    try {
      while (dirty.current) {
        dirty.current = false
        const changes = readChanges()
        const body = JSON.stringify(changes)
        const response = await fetch('/api/primitivo/palette?collection=bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: new Blob([body]).size < 64000,
        })
        if (response.status === 401) {
          signedIn.current = false
          setBookmarks(new Set(readChanges().add))
          return
        }
        if (!response.ok) throw new Error()
        const data = await response.json()
        signedIn.current = true
        const pending = readChanges()
        for (const action of ['add', 'remove'] as const) {
          const confirmed = new Set(changes[action])
          pending[action] = pending[action].filter(key => !confirmed.has(key))
        }
        if (changes.add.length || changes.remove.length) {
          localStorage.setItem(bookmarkKey, JSON.stringify(pending))
        }
        setBookmarks(applyChanges(data.bookmarks, pending))
      }
    } catch {
      showToast({ title: 'Could not sync favorites. Reopen Fonts to retry.' })
    } finally {
      running.current = false
    }
  }

  useEffect(() => {
    queueMicrotask(sync)
    window.addEventListener('focus', sync)
    window.addEventListener('online', sync)
    return () => {
      window.removeEventListener('focus', sync)
      window.removeEventListener('online', sync)
    }
  }, [])

  function changeBookmark(key: string, aliases: string[], checked: boolean) {
    const edit = checked ? { add: [key], remove: [] } : { add: [], remove: aliases }
    setBookmarks(previous => applyChanges(previous, edit))
    const pending = readChanges()
    const add = [...applyChanges(pending.add, edit)]
    const remove = new Set(pending.remove)
    if (checked) remove.delete(key)
    else if (signedIn.current || running.current) {
      for (const alias of aliases) remove.add(alias)
    }
    try {
      localStorage.setItem(bookmarkKey, JSON.stringify({ add, remove: [...remove] }))
      if (signedIn.current !== false) void sync()
    } catch {
      showToast({ title: 'Bookmark changes are available in this tab only.' })
    }
  }
  return { bookmarks, changeBookmark }
}
