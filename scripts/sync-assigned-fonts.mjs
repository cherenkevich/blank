import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const endpoint = 'https://blank.cherenkevich.com/api/primitivo/palette?collection=fonts'
const dir = fileURLToPath(new URL('../public/fonts/', import.meta.url))
const digest = data => createHash('sha256').update(data).digest('hex')
const formats = new Map([['OTTO', 'otf'], ['\x00\x01\x00\x00', 'ttf'], ['true', 'ttf'], ['wOFF', 'woff'], ['wOF2', 'woff2']])
async function get(query = '') {
  const result = await fetch(endpoint + query, { redirect: 'error', signal: AbortSignal.timeout(30000) })
  if (!result.ok) throw new Error('Font API returned ' + result.status)
  return result
}

const { roles } = await (await get()).json()
if (!roles || typeof roles !== 'object' || Array.isArray(roles)) throw new Error('Invalid font manifest')
const fonts = new Map()
for (const [role, { name, choices }] of Object.entries(roles)) {
  if (!['Display', 'Body', 'Accent', 'Mono'].includes(role) || !Array.isArray(choices) || !choices.length) {
    throw new Error('Invalid assignment')
  }
  for (const { id, weight } of choices) {
    if (!/^[a-f0-9]{64}$/.test(id) || !Number.isFinite(weight)) throw new Error('Invalid font')
    if (!fonts.has(id)) fonts.set(id, { name, weights: new Set() })
    fonts.get(id).weights.add(weight)
  }
}

await mkdir(dir, { recursive: true })
const cached = new Map()
for (const file of await readdir(dir)) {
  const match = file.match(/-([a-f0-9]{12})\.(otf|ttf|woff2?)$/)
  if (!match) continue
  const data = await readFile(dir + file)
  const id = digest(data)
  if (id.startsWith(match[1])) cached.set(file, { id, data })
}
const keep = new Set()
for (const [id, { name, weights }] of fonts) {
  const existing = [...cached.values()].find(entry => entry.id === id)
  const bytes = existing?.data ?? Buffer.from(await (await get('&asset=' + id)).arrayBuffer())
  const ext = formats.get(bytes.toString('latin1', 0, 4))
  if (!ext || digest(bytes) !== id) throw new Error('Invalid font download')
  const family = name.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 48) || 'Font'
  const file = [family, ...[...weights].sort((a,b) => a-b), id.slice(0, 12)].join('-') + '.' + ext
  keep.add(file)
  if (cached.get(file)?.id === id) continue
  const temp = dir + '.' + file + '.' + process.pid
  await writeFile(temp, bytes, { flag: 'wx' })
  await rename(temp, dir + file)
  console.log('Synced', file)
}
// Prune only intact managed copies after verifying the entire incoming set.
for (const file of cached.keys()) {
  if (!keep.has(file)) await unlink(dir + file)
}
