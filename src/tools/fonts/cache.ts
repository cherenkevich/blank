import { displayWeights, previewCuts, library, type Entry } from './model'

import type { Picture } from './gallery'

type Index = { images?: Picture[]; items: Omit<Entry, 'file'>[]; duplicates: number; skipped: number; added: string[] }

function openLibrary() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('blank-font-index', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('library')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

function access<T>(db: IDBDatabase, mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction('library', mode)
    const request = run(transaction.objectStore('library'))
    transaction.oncomplete = () => resolve(request.result)
    transaction.onabort = () => reject(transaction.error)
  })
}

async function read<T>(key: string): Promise<T | undefined> {
  const db = await openLibrary()
  try {
    return await access<T>(db, 'readonly', store => store.get(key))
  } finally {
    db.close()
  }
}

export const restoreIndex = () => read<Index>('latest')
export const readPreview = (id: string) => read<ArrayBuffer>('preview:' + id)

// Bump when the sample selection algorithm changes.
const samplePrefix = 'samples:v2:'
export const readSamples = (id: string) => read<Record<string, string>>(samplePrefix + id)

export async function saveSamples(id: string, labels: Record<string, string>) {
  const db = await openLibrary()
  try {
    await access(db, 'readwrite', store => store.put(labels, samplePrefix + id))
  } finally {
    db.close()
  }
}

export async function saveIndex(items: Entry[], duplicates: number, skipped: number, added: Set<string>, images: Picture[]) {
  const db = await openLibrary()
  try {
    const index: Index = { images, items: items.map(({ file: _file, ...data }) => data), duplicates, skipped, added: [...added] }
    await access(db, 'readwrite', store => store.put(index, 'latest'))
  } finally {
    db.close()
  }
}

export async function savePreviews(items: Entry[], signal: AbortSignal, progress: (done: number, total: number) => void) {
  const previews = new Map<string, File | undefined>()
  const cuts = library(items).flat().flatMap(family => previewCuts(family.styles))
  // Save the main previews first in case browser storage runs out.
  for (const { item } of cuts) previews.set('preview:' + item.id, item.file)
  for (const cut of cuts) {
    for (const { item } of displayWeights(cut.styles)) previews.set('preview:' + item.id, item.file)
  }
  for (const { styles } of cuts) {
    for (const item of styles) previews.set('preview:' + item.id, item.file)
  }
  const db = await openLibrary()
  try {
    const keys = await access(db, 'readonly', store => store.getAllKeys())
    const existing = new Set(keys)
    const stale = keys.filter(key => {
      if (typeof key !== 'string') return false
      if (key.startsWith('samples:')) return !key.startsWith(samplePrefix) || !previews.has('preview:' + key.slice(samplePrefix.length))
      return key.startsWith('preview:') && !previews.has(key)
    })
    if (stale.length) await access(db, 'readwrite', store => {
      for (const key of stale) store.delete(key)
      return store.count()
    })
    let done = 0
    let complete = true
    for (const [key, file] of previews) {
      if (signal.aborted) return false
      if (done % 10 === 0) progress(done, previews.size)
      done++
      if (existing.has(key)) continue
      if (!file) { complete = false; continue }
      try {
        const bytes = await file.arrayBuffer()
        await access(db, 'readwrite', store => store.put(bytes, key))
      } catch (error) {
        if (error instanceof DOMException && error.name === 'QuotaExceededError') return false
        complete = false
      }
    }
    return complete
  } finally {
    db.close()
  }
}

export function readAssignment<T>(role: string) {
  return read<T>('assignment:' + role)
}

export async function writeAssignment(role: string, value: unknown) {
  const db = await openLibrary()
  try {
    const key = 'assignment:' + role
    await access(db, 'readwrite', store => store.put(value, key))
  } finally {
    db.close()
  }
}
