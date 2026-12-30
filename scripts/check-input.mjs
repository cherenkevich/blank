import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const browser = process.env.CHROMIUM_BIN
if (!browser) throw new Error('Set CHROMIUM_BIN to a Chromium or Chrome executable.')
const origin = process.argv[2] ?? 'http://localhost:6006'
const url = new URL('iframe.html?id=blank-components-input--variants&viewMode=story', origin.replace(/\/?$/, '/'))
const profile = await mkdtemp(join(tmpdir(), 'blank-input-check-'))
const chrome = spawn(browser, ['--headless', '--disable-gpu', '--remote-debugging-pipe', `--user-data-dir=${profile}`], {
  stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe'],
})
chrome.on('error', error => console.error(error.message))
const exited = new Promise(resolve => chrome.once('close', resolve))
const pending = new Map()
let buffer = ''
let id = 0
chrome.stdio[4].on('data', chunk => {
  buffer += chunk
  const messages = buffer.split('\0')
  buffer = messages.pop()
  for (const message of messages) {
    const data = JSON.parse(message)
    pending.get(data.id)?.(data)
    pending.delete(data.id)
  }
})
function call(method, params = {}, sessionId) {
  const requestId = ++id
  const response = new Promise((resolve, reject) => {
    pending.set(requestId, data => data.error ? reject(new Error(data.error.message)) : resolve(data.result))
    chrome.stdio[3].write(JSON.stringify({ id: requestId, method, params, sessionId }) + '\0')
  })
  return Promise.race([response, browserStopped])
}
const browserStopped = exited.then(() => { throw new Error('Chromium exited before the checks finished.') })
const watchdog = setTimeout(() => chrome.kill(), 45_000)
try {
  const { targetId } = await call('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true })
  const page = (method, params) => call(method, params, sessionId)
  const run = async expression => {
    const result = await page('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception.description)
    return result.result.value
  }
  const resize = width => page('Emulation.setDeviceMetricsOverride', { width, height: 760, deviceScaleFactor: 1, mobile: false })
  await resize(1280)
  await page('Page.navigate', { url: url.href })
  for (let i = 0; i < 35; i++) {
    if (await run("document.querySelector('input[aria-label=Search]') !== null").catch(() => false)) break
    await delay(300)
  }
  assert.ok(await run("document.querySelector('input[aria-label=Search]') !== null"), 'Input story loaded')
  const exampleLabels = await run("Array.from(document.querySelectorAll('.input-demo__examples [data-input-control]'), field => field.getAttribute('aria-label'))")
  assert.equal(exampleLabels.length, 100, 'Input demo has 100 examples')
  assert.equal(new Set(exampleLabels).size, 100, 'Example labels are unique')
  for (const [label, padding] of [['Display name', '16px'], ['Checking availability', '16px'], ['Project name', '16px'], ['Search', '44px']]) {
    const selector = `input[aria-label="${label}"]`
    assert.equal(await run(`getComputedStyle(document.querySelector(${JSON.stringify(selector)})).paddingInlineStart`), padding, label)
  }
  for (const label of ['Website', 'Username', 'Invoice number']) {
    const gap = await run(`(() => {
      const control = document.querySelector('input[aria-label="${label}"]')
      const prefix = control.previousElementSibling.querySelector('.blank-input__affix')
      return control.getBoundingClientRect().left + parseFloat(getComputedStyle(control).paddingLeft)
        - prefix.getBoundingClientRect().right
    })()`)
    assert.ok(Math.abs(gap) < 0.1, `${label}: expected zero gap after prefix, got ${gap}px`)
  }
  for (const theme of ['light', 'dark']) {
    await run(`document.documentElement.dataset.theme = '${theme}'`)
    for (const label of [
      'Project name', 'Search', 'Postal code', 'Discount code', 'Notes, S', 'Feedback, L',
    ]) {
      const control = `document.querySelector('[data-input-control][aria-label="${label}"]')`
      const { x, y, expected } = await run(`(() => {
        document.activeElement?.blur()
        const control = ${control}
        control.scrollIntoView({ block: 'center' })
        const { left, top, height } = control.getBoundingClientRect()
        const swatch = document.createElement('span')
        swatch.style.backgroundColor = control.closest('.blank-input[data-invalid]') && document.documentElement.dataset.theme === 'dark'
          ? 'var(--blank-color-bg-danger-secondary)'
          : 'var(--blank-color-bg-neutral-focus)'
        control.parentElement.append(swatch)
        const expected = getComputedStyle(swatch).backgroundColor
        swatch.remove()
        return { x: left + parseFloat(getComputedStyle(control).paddingLeft) + 4, y: top + Math.min(24, height / 2), expected }
      })()`)
      await page('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await page('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
      await delay(120)
      const state = await run(`(() => {
        const control = ${control}
        return { focused: control.matches(':focus'), background: getComputedStyle(control).backgroundColor,
          overlay: getComputedStyle(control.parentElement, '::after').visibility }
      })()`)
      await page('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
      assert.deepEqual(state, { focused: true, background: expected, overlay: 'hidden' }, `${theme}: ${label} during mouse-down`)
      assert.equal(await run(`getComputedStyle(${control}).backgroundColor`), expected, `${theme}: ${label} after release`)
    }
  }
  await run("document.documentElement.dataset.theme = 'light'")
  const tagInput = "document.querySelector('input[aria-label=\"Add a tag\"]')"
  const tagExists = label => run(`!!document.querySelector('button[aria-label="Remove ${label}"]')`)
  async function pressKey(key, windowsVirtualKeyCode, autoRepeat = false) {
    for (const type of ['keyDown', 'keyUp']) {
      await page('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode, autoRepeat: type === 'keyDown' && autoRepeat })
    }
  }
  await run(tagInput + '.focus()')
  await page('Input.insertText', { text: 'Keyboard tag' })
  await pressKey('Enter', 13)
  assert.equal(await tagExists('Keyboard tag'), true)
  await page('Input.insertText', { text: 'x' })
  await pressKey('Backspace', 8)
  assert.equal(await run(tagInput + '.value'), '')
  assert.equal(await tagExists('Keyboard tag'), true, 'Erasing the draft preserves the last tag')
  await pressKey('Backspace', 8, true)
  assert.equal(await tagExists('Keyboard tag'), true, 'Key repeat preserves the last tag')
  await pressKey('Backspace', 8)
  assert.equal(await tagExists('Keyboard tag'), false, 'Backspace on empty entry removes the last tag')
  assert.equal(await tagExists('Product'), true, 'Earlier tags remain')
  assert.equal(await run(tagInput + ".matches(':focus')"), true)
  await resize(375)
  await page('Emulation.setTouchEmulationEnabled', {enabled:true,maxTouchPoints:1})
  await page('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  const labels = await run("Array.from(document.querySelectorAll('input[data-input-control]:enabled'), input => input.getAttribute('aria-label'))")
  assert.ok(labels.length > 0, 'Editable examples loaded')
  const find = selector => 'document.querySelector(' + JSON.stringify(selector) + ')'
  async function tap(selector, entry = false) {
    const el = find(selector)
    const point = await run("(() => { const el = " + el + "; el.scrollIntoView({block:'center'}); const r = el.getBoundingClientRect(); return {x:" + (entry ? "r.left + parseFloat(getComputedStyle(el).paddingLeft) + 5" : "r.left + r.width/2") + ",y:" + (entry ? "r.top + parseFloat(getComputedStyle(el).paddingTop) + 12" : "r.top + r.height/2") + "} })()")
    await page('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[point]})
    await page('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]})
  }
  for (const label of labels) {
    const field = 'input[aria-label="' + label + '"]'
    const clear = '.blank-input:has(' + field + ') .blank-input__clear'
    const input = find(field)
    const action = find(clear)
    const initiallyFilled = await run('Boolean(' + input + '.value)')
    if (label === 'Search') assert.equal(initiallyFilled, true)
    assert.equal(await run('getComputedStyle(' + action + ').opacity'), initiallyFilled ? '1' : '0', label)
    await tap(field, true)
    assert.equal(await run(input + ' === document.activeElement'), true, label)
    await page('Input.insertText', {text:'1'})
    assert.equal(await run('getComputedStyle(' + action + ').opacity'), '1', label)
    await tap(clear + ' button')
    assert.equal(await run(input + '.value'), '', label)
    assert.equal(await run(input + ' === document.activeElement'), true, label)
    assert.equal(await run('getComputedStyle(' + action + ').opacity'), '0', label)
  }
  const other = 'input[aria-label="Distance"]'
  const search = 'input[aria-label="Search"]'
  await tap(search, true)
  await page('Input.insertText', { text: 'Amsterdam' })
  await tap(other, true)
  await tap('button[aria-label="Clear search"]')
  assert.equal(await run(find(search) + '.value'), '')
  assert.equal(await run(find(other) + ' === document.activeElement'), true)
  await tap(search, true)
  await page('Input.insertText', {text:'Amsterdam'})
  const button = find('button[aria-label="Clear search"]')
  const point = await run("(() => { const b = " + button + "; b.scrollIntoView({block:'center'}); const r = b.getBoundingClientRect(); const x = r.left + r.width/2; const y = r.top + r.height/2; if (r.width !== 24 || r.height !== 24) throw Error('Visible button changed size'); for (const [dx,dy] of [[21,0],[-21,0],[0,21],[0,-21]]) { if (document.elementFromPoint(x+dx,y+dy)?.closest('button') !== b) throw Error('Tap target missed at '+dx+','+dy); } return {x:x-20,y:y}; })()")
  await page('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[point]})
  await page('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]})
  assert.equal(await run(find(search) + '.value'), '')
  assert.equal(await run(find(search) + ' === document.activeElement'), true)
  assert.equal(await run("document.querySelectorAll('.blank-input:disabled .blank-input__clear, .blank-input:has(select[data-input-control]) .blank-input__clear').length"), 0)
  const budget = 'input[aria-label="Budget"]'
  await tap(budget, true)
  await page('Input.insertText', {text:'123'})
  assert.equal(await run("(() => { const select=document.querySelector('select[aria-label=Currency]'); select.scrollIntoView({block:'center'}); const r=select.getBoundingClientRect(); return document.elementFromPoint(r.left+1,r.top+r.height/2)===select })()"), true)
  for (const [label, edge] of [['Currency', 'right'], ['Calling code', 'left']]) {
    assert.equal(await run(`(() => {
      const select = ${find('select[aria-label="' + label + '"]')};
      select.scrollIntoView({block: 'center'});
      const field = select.closest('.blank-input').getBoundingClientRect();
      const control = select.getBoundingClientRect();
      const x = ${edge === 'right' ? 'field.right - 1' : 'field.left + 1'};
      const centerX = (control.left + control.right) / 2;
      return document.elementFromPoint(x, (field.top + field.bottom) / 2) === select
        && document.elementFromPoint(centerX, field.top + 1) === select
        && document.elementFromPoint(centerX, field.bottom - 1) === select
        && document.elementFromPoint((field.left + field.right) / 2, (field.top + field.bottom) / 2)
          === select.closest('.blank-input').querySelector('input[data-input-control]');
    })()`), true, label + ' tap target')
  }
  const loading = 'input[aria-label="Checking availability"]'
  const wrapper = '.blank-input:has(' + loading + ')'
  const spinner = wrapper + ' .blank-spinner'
  const clearLoading = wrapper + ' button[aria-label="Clear text"]'
  const rect = selector => run(find(selector) + '.getBoundingClientRect().toJSON()')
  const rightPadding = () => run('parseFloat(getComputedStyle(' + find(loading) + ').paddingRight)')
  const emptyPadding = await rightPadding()
  const emptySpinner = await rect(spinner)
  const field = await rect(loading)
  assert.equal(Math.round(field.right - emptySpinner.right), 12)
  await tap(loading, true)
  await page('Input.insertText', {text:'Loading'})
  await delay(100)
  assert.ok((await rect(clearLoading)).right < (await rect(spinner)).left)
  assert.equal((await rect(spinner)).right, emptySpinner.right)
  assert.equal(await rightPadding(), emptyPadding + 32)
  await tap(clearLoading)
  await delay(90)
  assert.equal(await rightPadding(), emptyPadding)
  assert.equal((await rect(spinner)).right, emptySpinner.right)
  const tags = 'input[aria-label="Add a tag"]'
  const tagField = '.blank-input:has(' + tags + ')'
  const entry = tagField + ' .blank-input__tag-entry'
  const longTag = 'A long tag that should use the whole row before the next editable line'
  for (const width of [320, 375, 390, 430]) {
    await resize(width)
    await delay(90)
    await tap(tags, true)
    await page('Input.insertText', { text: longTag })
    await pressKey('Enter', 13)
    const badge = 'button[aria-label="Remove ' + longTag + '"]'
    await delay(90)
    assert.deepEqual(await rect(tags), await rect(tagField))
    assert.ok((await rect(badge)).right > (await rect(tags)).right - 19)
    assert.ok((await rect(entry)).top >= (await rect(badge)).bottom)
    await page('Input.insertText', { text: 'Draft' })
    const clearDraft = tagField + ' button[aria-label="Clear text"]'
    assert.equal((await rect(clearDraft)).top, (await rect(entry)).top)
    await tap(clearDraft)
    assert.equal(await run(find(tags) + '.value'), '')
    await tap(badge)
    assert.equal(await run(find(badge) + ' === null'), true)
    assert.equal(await run('document.documentElement.scrollWidth'), width)
  }
  for (const [label, size, rows, inset] of [
    ['Notes, S', 's', 2, 8],
    ['Description, M', 'm', 3, 12],
    ['Feedback, L', 'l', 3, 16],
  ]) {
    const field = 'textarea[aria-label="' + label + '"]'
    const clear = '.blank-input:has(' + field + ') .blank-input__clear button'
    await resize(320)
    await tap(field, true)
    const count = '.blank-input:has(' + field + ') .blank-input__count'
    const hasCount = size === 'm'
    const initial = await rect(field)
    assert.equal(initial.height, (rows + Number(hasCount)) * 24 + 2 * inset, label)
    assert.equal(await run(find(count) + ' !== null'), hasCount)
    if (hasCount) {
      assert.equal(await run(find(count) + '.textContent'), '19 / 240')
      const suffixInset = await run(`(() => {
        const input = document.querySelector('input[aria-label="Distance"]');
        const suffix = input.nextElementSibling.querySelector('.blank-input__affix');
        const text = document.createRange();
        text.selectNodeContents(suffix);
        return input.getBoundingClientRect().right - text.getBoundingClientRect().right;
      })()`)
      assert.equal(suffixInset, 16)
      assert.equal(initial.right - (await rect(count)).right, suffixInset)
      assert.equal(initial.bottom - (await rect(count)).bottom, inset)
    }
    assert.equal(await run(find(field) + '.closest(".blank-input").dataset.size'), size)
    if (size === 'l') assert.equal(await run(find(field) + '.getAttribute("aria-invalid")'), 'true')
    await page('Input.insertText', { text: '\nOne\nTwo\nThree\nFour' })
    await delay(90)
    const grown = await rect(field)
    const action = await rect(clear)
    assert.ok(grown.height > initial.height, label + ' grows with newlines')
    assert.equal(action.top - grown.top, inset, label)
    assert.equal(grown.right - action.right, inset, label)
    if (hasCount) {
      assert.equal(await run(find(count) + '.textContent'), '38 / 240')
      assert.equal(grown.bottom - (await rect(count)).bottom, inset)
    }
    if (size === 'l') assert.equal(await run(find(field) + '.hasAttribute("aria-invalid")'), false)
    await tap(clear)
    assert.equal(await run(find(field) + '.value'), '', label)
    assert.equal(await run(find(field) + ' === document.activeElement'), true, label)
    assert.equal((await rect(field)).height, initial.height, label + ' shrinks on Clear')
    if (hasCount) assert.equal(await run(find(count) + '.textContent'), '0 / 240')
    await page('Input.insertText', { text: 'Wrapped text '.repeat(32) })
    await delay(90)
    assert.ok((await rect(field)).height > grown.height, label + ' grows with wrapping')
    if (hasCount) {
      assert.equal(await run(find(field) + '.value.length'), 240)
      assert.equal(await run(find(count) + '.textContent'), '240 / 240')
    }
    await tap(clear)
  }
  console.log('Input regressions passed: Clear visibility and focus, 44 px target, affix select targets, spinner priority, tag wrapping, and Textarea growth, Clear alignment, and character counting at 320–430 px.')
} finally {
  clearTimeout(watchdog)
  chrome.kill()
  await exited
  await rm(profile, { recursive: true, force: true })
}
