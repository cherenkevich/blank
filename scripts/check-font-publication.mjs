import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile, copyFile } from 'node:fs/promises'
import { once } from 'node:events'
import { build } from 'esbuild'
import { chromium } from 'playwright'

await mkdir('.tmp', { recursive: true })
const dir = await mkdtemp('.tmp/font-api-')
const source = 'src/tools/primitives/'
const api = await readFile(source + 'primitives-api.php', 'utf8')
await writeFile(dir + '/api.php', api.replace("'/var/lib/blank-primitivo'", '__DIR__'))
await copyFile(source + 'font-publication.php', dir + '/font-publication.php')
await writeFile(dir + '/publication-pin.hash', execFileSync('php', ['-r', 'echo password_hash("1234", PASSWORD_DEFAULT);']))
await build({ entryPoints: ['src/tools/fonts/publication.ts'], outfile: dir + '/client.mjs',
  define: { 'import.meta.env.DEV': 'false' }, format: 'esm' })
const client = await import('../' + dir + '/client.mjs')
const server = spawn('php', ['-S', '127.0.0.1:0', dir + '/api.php'])
try {
  const [message] = await once(server.stderr, 'data')
  const url = message.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]
  const request = globalThis.fetch
  let cookie = ''
  globalThis.fetch = (path, options) => request(url + path, { ...options,
    headers: { ...options?.headers, origin: 'https://blank.cherenkevich.com', cookie } })
  const post = (collection, body) => fetch('/?collection=' + collection, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  assert.equal((await post('fonts', {})).status, 401)
  const login = await post('session', { action: 'login', pin: '1234' })
  cookie = login.headers.get('set-cookie').split(';')[0]
  assert.equal((await client.readFonts()).publisher, true)
  const bytes = await readFile('public/fonts/InterVariable.woff2')
  const id = data => createHash('sha256').update(data).digest('hex')
  const save = (role, data, count) => client.publish(role, {
    name: 'Test', key: 'Test', features: ['liga'], files: { [id(data)]: data },
    choices: Array.from({ length: count }, () => ({ id: id(data), weight: 400 })),
  })
  await save('Body', bytes, 3)
  await save('Display', bytes, 2)
  assert.deepEqual(await readdir(dir + '/fonts'), [id(bytes)])
  const bundle = await build({ entryPoints: ['src/tools/fonts/assignments.ts'], bundle: true,
    write: false, format: 'iife', globalName: 'assignments', define: { 'import.meta.env.DEV': 'false' } })
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.route('https://blank.test/**', async route => {
      const path = new URL(route.request().url())
      if (path.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
      const response = await fetch(path.pathname + path.search)
      await route.fulfill({ status: response.status, body: Buffer.from(await response.arrayBuffer()),
        contentType: response.headers.get('content-type') })
    })
    await page.goto('https://blank.test/')
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    const session = () => page.evaluate(async () => {
      await window.assignments.ready
      return [window.assignments.publisher, document.documentElement.style.getPropertyValue('--blank-font-family-body')]
    })
    assert.deepEqual(await session(), [true, 'BlankBody0, "Inter"'])
    const loginCookie = cookie
    cookie = ''
    await page.evaluate(() => window.assignments.refreshFontSession())
    assert.deepEqual(await session(), [false, 'BlankBody0, "Inter"'])
    cookie = loginCookie
    await page.evaluate(() => window.assignments.refreshFontSession())
    assert.deepEqual(await session(), [true, 'BlankBody0, "Inter"'])
  } finally {
    await browser.close()
  }
  const other = Buffer.concat([bytes, Buffer.alloc(1)]) // distinct fixture for storage checks
  await save('Body', other, 3)
  assert.equal((await readdir(dir + '/fonts')).length, 2)
  const { roles } = await client.readFonts()
  await post('fonts', { role: 'Display', slot: 0, offset: 0, chunk: 'YmFk' })
  const failed = await post('fonts', { ...roles.Display, role: 'Display',
    choices: Array(2).fill({ id: id('bad'), weight: 400 }) })
  assert.equal(failed.status, 409)
  assert.deepEqual((await client.readFonts()).roles, roles)
  await save('Display', other, 2)
  assert.deepEqual(await readdir(dir + '/fonts'), [id(other)])
  cookie = ''
  assert.equal((await fetch('/?collection=fonts&asset=' + id(bytes))).status, 404)
  const guest = await client.readFonts()
  assert.equal(guest.publisher, false)
  const downloaded = await client.download(guest.roles.Body)
  assert.deepEqual(Buffer.from(downloaded.files[id(other)]), other)
  console.log('PASS guest access, authenticated uploads, deduplication, failed replacement and cleanup')
} finally {
  server.kill()
  await rm(dir, { recursive: true, force: true })
}
