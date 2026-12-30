import { entry, type Entry, type Metadata } from './model'

export async function indexFiles(files: File[], previous: Map<string, Entry>, signal: AbortSignal,
  report: (current: number, total: number) => void) {
  const seen = new Set<string>()
  const fonts = files.filter(file => /\.(otf|ttf|woff2?)$/i.test(file.name))
  let worker: Worker | undefined
  let skipped = 0
  let duplicates = 0
  const imported: Entry[] = []
  function stop() {
    worker?.terminate()
    worker = undefined
  }
  signal.addEventListener('abort', stop)
  report(0, fonts.length)
  try {
    for (const [i,file] of fonts.entries()) {
      if (signal.aborted) break
      try {
        const buffer = await file.arrayBuffer()
        if (signal.aborted) break
        const hash = await crypto.subtle.digest('SHA-256', buffer)
        if (signal.aborted) break
        const id = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('')
        let data: Metadata | null | undefined = previous.get(id)
        if (seen.has(id)) duplicates++
        else {
          if (!data?.geometry) {
            worker ??= new Worker(new URL('./parse.worker.ts', import.meta.url), { type: 'module' })
            const parser = worker
            const parsed = await new Promise<Metadata | null>((resolve, reject) => {
              const timer = setTimeout(() => { stop(); reject() }, 15000)
              parser.onmessage = event => { clearTimeout(timer); resolve(event.data) }
              parser.onerror = () => { clearTimeout(timer); stop(); reject() }
              parser.postMessage({ buffer, id }, [buffer])
            })
            data = parsed ?? data
          }
          if (!data) skipped++
          else {
            imported.push(entry(file, data))
            seen.add(id)
          }
        }
      } catch { skipped++ }
      if (!signal.aborted && (i % 20 === 0 || i + 1 === fonts.length)) report(i+1, fonts.length)
    }
    return { imported, skipped, duplicates }
  } finally {
    signal.removeEventListener('abort', stop)
    stop()
  }
}
