import { useEffect, useMemo, useRef, useState } from 'react'
import { readPreview, readSamples, saveSamples } from './cache'
import { previewFeatures, sampleOnly } from './featureNames'
import type { Entry } from './model'

type Settings = Record<string, boolean>

function run(node: Text) {
  const parent = node.parentElement!
  const defaults: Settings = parent.closest('table') ? { tnum: true, lnum: true } : { onum: true, pnum: true }
  if (parent.matches('.fp-caps')) return { text: node.data, defaults: { case: true, cpsp: true, lnum: true } }
  if (parent.matches('.fp-fraction')) return { text: node.data, defaults: { frac: true } }
  if (parent.matches('.fp-sub')) defaults.subs = true
  if (parent.matches('.fp-super')) defaults.sups = true
  return { text: node.data, defaults }
}

export function useFeatures(item: Entry, settings: Settings) {
  const tags = useMemo(() => previewFeatures(item.features), [item])
  const [labels, setLabels] = useState<Record<string, string>>()
  const article = useRef<HTMLElement>(null)
  const getWorker = useRef<(() => Promise<Worker | undefined>) | null>(null)
  const previous = useRef(settings)
  const request = useRef(0)
  const nodes = useRef<Text[]>([])
  useEffect(() => {
    if (!tags.length) return
    let disposed = false
    let parser: Worker | undefined
    let ready: Promise<Worker | undefined> | undefined
    let fade: Animation | undefined
    const fallback = () => { if (!disposed) setLabels(current => current ?? {}) }
    function onMessage({ data }: MessageEvent) {
      if (disposed) return
      if (data.failed) return fallback()
      if (data.labels) {
        setLabels(data.labels)
        void saveSamples(item.id, data.labels).catch(() => { /* Storage is optional. */ })
        return
      }
      if (request.current !== data.request || !CSS.highlights) return
      const highlight = new Highlight()
      data.ranges.forEach((ranges: [number, number][], i: number) => {
        for (const [start, end] of ranges) {
          const range = new Range()
          range.setStart(nodes.current[i], start)
          range.setEnd(nodes.current[i], end)
          highlight.add(range)
        }
      })
      fade?.cancel()
      if (!highlight.size || !article.current) return
      CSS.highlights.set('fp-changed', highlight)
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      fade = article.current.animate(
        [{ '--fp-highlight-opacity': '65%' }, { '--fp-highlight-opacity': '0%' }],
        { delay: reduced ? 500 : 250, duration: reduced ? 0 : 250, easing: 'ease-out', fill: 'forwards' },
      )
      fade.onfinish = event => {
        if (event.target !== fade) return
        if (CSS.highlights.get('fp-changed') === highlight) CSS.highlights.delete('fp-changed')
        fade?.cancel()
      }
    }
    async function start(extract: boolean) {
      const buffer = await (item.file?.arrayBuffer() ?? readPreview(item.id))
      if (disposed) return
      if (!buffer) { fallback(); return }
      parser = new Worker(new URL('./features.worker.ts', import.meta.url), { type: 'module' })
      parser.onmessage = onMessage
      parser.onerror = fallback
      parser.postMessage({ buffer, tags: extract ? tags : undefined }, [buffer])
      return parser
    }
    // Cached chips need no worker until the first highlight request.
    getWorker.current = () => ready ??= start(false)
    void readSamples(item.id).catch(() => undefined).then(cached => {
      if (disposed) return
      if (cached) setLabels(cached)
      else ready = start(true).catch(() => { fallback(); return undefined })
    })
    return () => {
      disposed = true
      getWorker.current = null
      parser?.terminate()
      fade?.cancel()
      CSS.highlights?.delete('fp-changed')
    }
  }, [item, tags])

  useEffect(() => {
    const before = previous.current
    previous.current = settings
    if (before === settings || !article.current || !CSS.highlights) return
    const walker = document.createTreeWalker(article.current, NodeFilter.SHOW_TEXT)
    const text: Text[] = []
    while (walker.nextNode()) text.push(walker.currentNode as Text)
    nodes.current = text
    CSS.highlights.delete('fp-changed')
    const id = ++request.current
    void getWorker.current?.().then(worker => {
      if (id === request.current) worker?.postMessage({ request: id, runs: text.map(run), before, after: settings })
    }).catch(() => { /* Feature toggles still work without highlighting. */ })
  }, [settings])
  return { article, tags: !labels ? tags : tags.filter(tag => !sampleOnly.has(tag) || labels[tag]), labels }
}
