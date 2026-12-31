import type { Assignment, Role } from './assignments'

const endpoint = '/api/primitivo/palette?collection=fonts'
type Published = Omit<Assignment, 'files' | 'preview'>
type Manifest = { publisher: boolean; roles: Partial<Record<Role, Published>> }

export async function readFonts(): Promise<Manifest> {
  if (import.meta.env.DEV) return { publisher: false, roles: {} }
  const response = await fetch(endpoint)
  if (!response.ok) throw new Error('Cannot read shared fonts')
  return response.json()
}

const assets = new Map<string, Promise<ArrayBuffer>>()
export async function download(value: Published): Promise<Assignment> {
  const files: Assignment['files'] = {}
  await Promise.all(value.choices.map(async ({ id }) => {
    if (!assets.has(id)) assets.set(id, fetch(endpoint + '&asset=' + id).then(response => {
      if (!response.ok) throw new Error('Missing published font')
      return response.arrayBuffer()
    }))
    files[id] = await assets.get(id)!
  }))
  return { ...value, files }
}

async function post(data: object) {
  const response = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error('Font publication failed')
}

export async function publish(role: Role, { key, name, choices, features, files }: Assignment) {
  // Keep each request below the publication API’s 192 KB limit, including base64.
  const sent = new Set<string>()
  for (const [slot, { id }] of choices.entries()) {
    if (sent.has(id)) continue
    sent.add(id)
    const bytes = new Uint8Array(files[id])
    if (bytes.length > 16 * 1024 * 1024) throw new Error('Font too large')
    for (let offset = 0; offset < bytes.length; offset += 131072) {
      let binary = ''
      const end = Math.min(offset + 131072, bytes.length)
      for (let i = offset; i < end; i += 8192) {
        binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + 8192, end)))
      }
      await post({ role, slot, offset, chunk: btoa(binary) })
    }
  }
  await post({ role, key, name, choices, features })
}
