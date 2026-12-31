import { useEffect, useRef, useState } from 'react'
import { readPreview } from './cache'
import { type Entry, weight } from './model'

// CSS weight descriptors accept 1–1000 even when the OpenType axis starts at 0.
export const cssWeight = (value: number) => Math.min(1000, Math.max(1, value))

function register(item: Entry) {
  const axis = item.axes.wght
  const family = 'blankPreview' + item.id
  const style = item.slant || 'normal'
  const resource = { users: 0, face: undefined as FontFace | undefined, family, style,
    ready: (item.file?.arrayBuffer() ?? readPreview(item.id)).then(async bytes => {
      if (!bytes) throw new Error('Preview unavailable')
      if (!resource.users) return
      const face = new FontFace(family, bytes, {
        style, weight: axis ? cssWeight(axis.min) + ' ' + cssWeight(axis.max) : String(cssWeight(weight(item))),
      })
      await face.load()
      if (resource.users) {
        document.fonts.add(face)
        resource.face = face
      }
    }) }
  return resource
}
const cache = new Map<Entry, ReturnType<typeof register>>()

export function usePreview(item: Entry, mode: 'lazy' | 'eager' = 'lazy') {
  const ref = useRef<HTMLDivElement>(null)
  const [state, set] = useState<{ item: Entry; family?: string; failed?: boolean }>()
  useEffect(() => {
    let release: (() => void) | undefined
    function update(visible: boolean) {
      if (!visible) {
        release?.()
        release = undefined
        set(undefined)
      } else if (!release) {
        const resource = cache.get(item) ?? register(item)
        cache.set(item, resource)
        resource.users++
        let active = true
        resource.ready.then(() => {
          if (active) set({ item, family: resource.family })
        }, () => { if (active) set({ item, failed: true }) })
        release = () => {
          active = false
          if (!--resource.users) {
            if (resource.face) document.fonts.delete(resource.face)
            cache.delete(item)
          }
        }
      }
    }
    if (mode === 'eager') {
      update(true)
      return release
    }
    const observer = new IntersectionObserver(([event]) => update(event.isIntersecting), { rootMargin: '200px' })
    observer.observe(ref.current!)
    return () => { observer.disconnect(); release?.() }
  }, [item, mode])
  return { ref, ...(state?.item === item ? state : {}) }
}

// Keep the displayed face registered while the next file is loading.
export function useDrivePreview(item: Entry) {
  const [state, set] = useState<{ item: Entry; family: string }>()
  const [failed, setFailed] = useState(false)
  const current = useRef<(() => void) | undefined>(undefined)
  useEffect(() => {
    const resource = cache.get(item) ?? register(item)
    cache.set(item, resource)
    resource.users++
    let active = true
    let retained = false
    const release = () => {
      if (!--resource.users) {
        if (resource.face) document.fonts.delete(resource.face)
        cache.delete(item)
      }
    }
    setFailed(false)
    resource.ready.then(() => {
      if (!active) return
      retained = true
      const previous = current.current
      current.current = release
      set({ item, family: resource.family })
      // Keep the old face until React has committed the new style.
      requestAnimationFrame(() => previous?.())
    }, () => { if (active) setFailed(true) })
    return () => { active = false; if (!retained) release() }
  }, [item])
  useEffect(() => () => { current.current?.(); current.current = undefined }, [])
  return { state, failed }
}
