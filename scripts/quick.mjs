import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const args = process.argv.slice(2)
if (!args.length || args.includes('--help')) {
  console.log(`npm run quick -- Component|story-id 'CSS selector' [options] [--next Component ...]
  --click 'Button name'   Click an exact accessible name before checking visibility
  --width 390             Viewport width in CSS pixels
  --css property          Print the computed value
  --expect property=value Assert a computed CSS value
  --hover-same property   Assert hover leaves the value unchanged
  --hover-change property Assert hover changes the value
  --shot                  Save the viewport to .tmp/quick-N.png
Use a unique selector. Set STORYBOOK_URL for custom ports (defaults to 6006/6007).
Install Chromium once with npx playwright install chromium or set CHROMIUM_BIN.`)
  process.exit(0)
}

async function storyUrl(id) {
  const origins = process.env.STORYBOOK_URL ? [process.env.STORYBOOK_URL]
    : ['http://127.0.0.1:6006', 'http://127.0.0.1:6007']
  for (const origin of origins) {
    const base = origin.replace(/\/?$/, '/')
    const index = await fetch(new URL('index.json', base), { signal: AbortSignal.timeout(3000) })
      .then(response => response.json()).catch(() => null)
    if (index?.entries?.[id]) return new URL('iframe.html?viewMode=story&id=' + encodeURIComponent(id), base).href
  }
  throw new Error('Story ' + id + ' unavailable. Check STORYBOOK_URL or start npm run storybook -- --ci.')
}

async function check(browser, items, number) {
  const [name, selector, ...flags] = items
  if (!name || !selector) throw new Error('Expected a component and selector. See --help.')
  const id = name.includes('--') ? name : 'blank-components-' + name.toLowerCase() + '--variants'
  const options = new Map()
  while (flags.length) {
    const key = flags.shift()
    if (key === '--shot') options.set(key, true)
    else if (['--width', '--click', '--css', '--expect', '--hover-same', '--hover-change'].includes(key) && flags.length)
      options.set(key, flags.shift())
    else throw new Error('Invalid option or missing value: ' + key)
  }
  const page = await browser.newPage({ viewport: { width: Number(options.get('--width') ?? 1280), height: 800 } })
  page.setDefaultTimeout(5000)
  await page.goto(await storyUrl(id), { waitUntil: 'domcontentloaded', timeout: 15000 })
  const root = page.locator('#storybook-root')
  if (options.has('--click')) await root.getByRole('button', { name: options.get('--click'), exact: true }).click()
  const target = page.locator(selector)
  await target.waitFor({ state: 'visible' })
  const css = async property => {
    const value = await target.evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop), property)
    if (!value) throw new Error('No computed value for ' + property)
    return value
  }
  const results = []
  for (const [key, value] of options) {
    if (key === '--css') results.push(value + '=' + await css(value))
    if (key === '--expect') {
      const [prop, ...expected] = value.split('=')
      const actual = await css(prop)
      if (actual !== expected.join('=')) throw new Error('Expected ' + value + ', got ' + actual)
      results.push(value)
    }
    if (key.startsWith('--hover-')) {
      await target.hover({ trial: true })
      const box = await target.boundingBox()
      const { width, height } = page.viewportSize()
      await page.mouse.move(box.x > 0 ? 0 : width - 1, box.y > 0 ? 0 : height - 1)
      if (await target.evaluate(el => el.matches(':hover'))) throw new Error('Cannot move pointer outside target')
      const before = await css(value)
      await target.hover()
      await target.evaluate(async (el, property) => {
        if (!el.matches(':hover')) throw new Error('Pointer missed target')
        getComputedStyle(el).getPropertyValue(property)
        await Promise.all(el.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished))
      }, value)
      const after = await css(value)
      if ((before === after) !== (key === '--hover-same')) throw new Error(key + ' ' + value + ': ' + before + ' → ' + after)
      results.push(value + ': ' + before + ' → ' + after)
    }
  }
  if (options.has('--shot')) {
    const path = '.tmp/quick-' + number + '.png'
    await page.screenshot({ path })
    results.push(path)
  }
  console.log('PASS', id, selector, ...results)
  await page.close()
}

await mkdir('.tmp', { recursive: true })
process.env.TMPDIR = resolve('.tmp')
const { chromium } = await import('playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN })
try {
  let number = 0
  while (args.length) {
    const split = args.indexOf('--next')
    await check(browser, args.splice(0, split < 0 ? args.length : split), ++number)
    if (args.length) args.shift()
  }
} catch (error) {
  console.error(error.message.split('\n').slice(0, 5).join('\n'))
  process.exitCode = 1
} finally {
  await browser.close()
}
