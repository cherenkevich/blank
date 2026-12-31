import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const browser = process.env.CHROMIUM_BIN
if (!browser) throw new Error('Set CHROMIUM_BIN to a Chromium or Chrome executable.')
const origin = process.argv[2] ?? 'http://localhost:6006'
const url = new URL('iframe.html?id=blank-components-slider--variants&viewMode=story', origin.replace(/\/?$/, '/'))
await mkdir('.tmp', { recursive: true })
const profile = await mkdtemp(join('.tmp', 'blank-slider-check-'))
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
    if (await run("document.querySelectorAll('.blank-slider').length === 15").catch(() => false)) break
    await delay(300)
  }
  assert.equal(await run("document.querySelectorAll('.blank-slider').length"), 15, 'Slider story loaded')
  for (const [size, height] of [['xs', 32], ['s', 40], ['m', 48], ['l', 56]]) {
    assert.equal(await run(`document.querySelector('.blank-slider[data-size=${size}]').getBoundingClientRect().height`),
      height, `${size.toUpperCase()} surface height`)
  }
  for (const part of ['label', 'value']) {
    assert.equal(await run(`getComputedStyle(document.querySelector('.blank-slider[data-size=xs] .blank-slider__${part}')).fontSize`),
      '14px', `XS ${part} uses Body S`)
  }
  const control = "document.querySelector('.blank-slider__range')"
  const value = () => run(control + '.valueAsNumber')
  const key = async (key, code, number) => {
    await page('Input.dispatchKeyEvent', {type:'keyDown',key,code,windowsVirtualKeyCode:number})
    await page('Input.dispatchKeyEvent', {type:'keyUp',key,code,windowsVirtualKeyCode:number})
    await delay(30)
  }
  await run(control + '.focus()')
  await key('ArrowRight','ArrowRight',39)
  assert.equal(await value(), .51, 'Native arrow-key step')
  await key('Home','Home',36)
  assert.equal(await value(), 0, 'Home')
  assert.ok(await run(`(() => {
    const slider=document.querySelector('.blank-slider')
    const thumb=slider.querySelector('.blank-slider__handle > span').getBoundingClientRect()
    const track=slider.getBoundingClientRect()
    return thumb.width===track.height-4 && thumb.height===thumb.width && thumb.top===track.top+2 && Math.abs(thumb.left-track.left-2)<0.1
  })()`), 'Square handle aligns at Home')
  await key('End','End',35)
  assert.equal(await value(), 1, 'End')
  assert.ok(await run(`(() => {
    const slider=document.querySelector('.blank-slider')
    const thumb=slider.querySelector('.blank-slider__handle > span').getBoundingClientRect()
    const track=slider.getBoundingClientRect()
    return thumb.width===track.height-4 && thumb.height===thumb.width && thumb.top===track.top+2 && Math.abs(thumb.right-track.right+2)<0.1
  })()`), 'Square handle aligns at End')
  await key('Enter','Enter',13)
  assert.ok(await run("!!document.querySelector('.blank-slider__editor:focus')"), 'Keyboard precise edit')
  await page('Input.insertText', {text:'0.37'})
  await key('Enter','Enter',13)
  assert.equal(await value(), .37, 'Precise value commit')
  await key('Enter','Enter',13)
  await page('Input.insertText', {text:'0.91'})
  await key('Escape','Escape',27)
  assert.equal(await value(), .37, 'Escape preserves original value')
  await key('Enter','Enter',13)
  await page('Input.insertText', {text:'999'})
  await key('Enter','Enter',13)
  assert.equal(await value(), 1, 'Precise value clamps to max')
  const markPositions = label => run(`Array.from(document.querySelector(
    'input[aria-label="${label}"]').closest('.blank-slider').querySelectorAll('.blank-slider__ticks > span'),
    mark => mark.style.insetInlineStart)`)
  assert.deepEqual(await markPositions('Minimum'), ['25%', '50%', '75%'], '30–70 marks 40, 50, and 60')
  assert.deepEqual(await markPositions('Maximum'), ['20%', '40%', '60%', '80%'], '100–150 marks every ten')
  assert.ok(await run(`(() => {
    const slider = document.querySelector('input[aria-label="Minimum"]').closest('.blank-slider')
    const track = slider.getBoundingClientRect()
    const handle = slider.querySelector('.blank-slider__handle').getBoundingClientRect()
    return [...slider.querySelectorAll('.blank-slider__ticks > span')].every((tick, index) => {
      const box = tick.getBoundingClientRect()
      const expected = track.left + handle.width / 2 + (track.width - handle.width) * (index + 1) / 4
      return Math.abs(box.left + box.width / 2 - expected) < 1
    })
  })()`), 'Marks align with the handle center')
  const rect = (label = 'Opacity') => run(`(() => {
    const root=document.querySelector('input[aria-label="${label}"]').closest('.blank-slider');
    root.scrollIntoView({block:'center'});
    const r=root.getBoundingClientRect();
    return {x:r.left,y:r.top,width:r.width,height:r.height};
  })()`)
  const mouse = async (type,x,y,buttons=0) => { await page('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'&&!buttons?'none':'left',buttons,clickCount:type==='mouseMoved'?0:1}); await delay(30) }
  const minimumRect = await rect('Minimum')
  await mouse('mousePressed', minimumRect.x + minimumRect.width * .35, minimumRect.y + minimumRect.height / 2, 1)
  await mouse('mouseReleased', minimumRect.x + minimumRect.width * .35, minimumRect.y + minimumRect.height / 2)
  assert.equal(await run("document.querySelector('input[aria-label=Minimum]').valueAsNumber"), 40,
    'Click at 44 snaps to the marked value 40')
  let r=await rect()
  await mouse('mousePressed', r.x+r.width*.49,r.y+r.height/2,1)
  await delay(130)
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__fill')).opacity"),'0.6','Press increases fill opacity to 60%')
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__content')).opacity"),'0.8','Press leaves text opacity unchanged')
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__ticks')).opacity"),'0.5','Press reveals ticks')
  await mouse('mouseReleased', r.x+r.width*.49,r.y+r.height/2)
  assert.equal(await value(), .5, 'Click snaps to a round mark')
  const progress=await run(`new Promise(resolve => {
    const fill=document.querySelector('.blank-slider__fill');
    const samples=[];
    const start=performance.now();
    function sample(now) {
      const track=fill.parentElement.getBoundingClientRect();
      const thumb=fill.parentElement.querySelector('.blank-slider__handle > span').getBoundingClientRect();
      const end=fill.getBoundingClientRect().right;
      samples.push(Math.abs(end-thumb.right-2)<0.1 ? (end-track.left-track.height)/(track.width-track.height) : NaN);
      if(now-start<850)requestAnimationFrame(sample);else resolve(samples);
    }
    requestAnimationFrame(sample);
  })`)
  assert.ok(progress.every(p=>p>=.4999 && p<=1.0001),'Fill stays 2 px beyond the handle throughout the click without overshoot')
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__fill')).opacity"),'0.3','Resting fill is subtle')
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__content')).opacity"),'0.8','Resting text returns to its normal intensity')
  const surfaceColor = () => run("getComputedStyle(document.querySelector('.blank-slider__surface')).backgroundColor")
  const hoveredSurface = await surfaceColor()
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__handle > span')).opacity"), '1', 'Handle remains visible on hover')
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__ticks')).opacity"), '0.5', 'Hover reveals ticks')
  const valueRect = await run("document.querySelector('.blank-slider__value').getBoundingClientRect().toJSON()")
  await mouse('mouseMoved', valueRect.x + valueRect.width / 2, valueRect.y + valueRect.height / 2)
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__value')).textDecorationLine"), 'none', 'Hover leaves value text plain')
  await mouse('mouseMoved', 0, 0)
  assert.equal(await surfaceColor(), hoveredSurface, 'Hover leaves the surface color unchanged')
  await key('ArrowRight','ArrowRight',39)
  assert.notEqual(await surfaceColor(), hoveredSurface, 'Keyboard focus tints the surface')
  await delay(150)
  await mouse('mousePressed', r.x+r.width*.3,r.y+r.height/2,1)
  await mouse('mouseMoved', r.x+r.height/2+(r.width-r.height)*.673,r.y+r.height/2,1)
  assert.equal(await value(), .67, 'Drag remains precise')
  await mouse('mouseReleased', r.x+r.height/2+(r.width-r.height)*.673,r.y+r.height/2)
  assert.equal(await value(), .67)
  await mouse('mousePressed', r.x+r.width*.6,r.y+r.height/2,1)
  await mouse('mouseMoved', r.x+r.width+80,r.y+r.height/2,1)
  assert.equal(await value(), 1, 'Drag clamps at max')
  assert.ok(await run("Math.abs(document.querySelector('.blank-slider__surface').getBoundingClientRect().left-"+r.x+")<0.5"),'Right pull anchors the left edge')
  assert.ok(await run("getComputedStyle(document.querySelector('.blank-slider__surface')).transform !== 'matrix(1, 0, 0, 1, 0, 0)'"), 'Edge resistance')
  await mouse('mouseReleased', r.x+r.width+80,r.y+r.height/2)
  await delay(220)
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__surface')).transform"), 'none', 'Stretch settles')
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider')).transform"),'none','Entire bar returns on release')
  await mouse('mousePressed',r.x+r.width*.4,r.y+r.height/2,1)
  await mouse('mouseMoved',r.x-80,r.y+r.height/2,1)
  assert.equal(await value(),0,'Drag clamps at min')
  assert.ok(await run("Math.abs(document.querySelector('.blank-slider__surface').getBoundingClientRect().right-"+(r.x+r.width)+")<0.5"),'Left pull anchors the right edge')
  await mouse('mouseReleased',r.x-80,r.y+r.height/2)
  await delay(220)
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider')).transform"),'none','Left pull settles')
  // A value tap behaves like a track click and never opens a delayed editor.
  const vr=await run(`(() => {const r=document.querySelector('.blank-slider__value').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`)
  await mouse('mousePressed',vr.x,vr.y,1)
  await mouse('mouseReleased',vr.x,vr.y)
  await delay(900)
  assert.equal(await run("document.querySelector('.blank-slider__editor')"),null,'Value tap does not open editing')
  const speed="document.querySelector('input[name=playbackSpeed]')"
  await run(speed+'.focus()')
  await key('ArrowRight','ArrowRight',39)
  assert.equal(await run(speed+'.valueAsNumber'),1.05)
  assert.equal(await run("new FormData(document.querySelector('form')).get('playbackSpeed')"),'1.05', 'Native form value')
  await run("document.querySelector('form').reset()")
  await delay(80)
  assert.equal(await run(speed+'.valueAsNumber'),1, 'Form reset')
  assert.equal(await run("document.querySelector('form .blank-slider__value').textContent"),'1.00×', 'Reset display')
  const disabled="document.querySelector('.blank-slider[data-disabled] input')"
  assert.ok(await run(disabled+'.disabled'))
  const before=await run(disabled+'.value')
  await run(disabled+'.click()')
  assert.equal(await run(disabled+'.value'),before)
  // A drag owns single-finger movement, including large vertical drift.
  await resize(375)
  await page('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
  assert.ok(await run("matchMedia('(pointer: coarse)').matches"), 'Coarse pointer emulation is active')
  for (const [size, height] of [['xs', 32], ['s', 40]]) {
    const track = `document.querySelector('.blank-slider[data-size=${size}]')`
    assert.equal(await run(track + ".querySelector('.blank-slider__surface').getBoundingClientRect().height"), height,
      `${size.toUpperCase()} retains its surface height with touch input`)
    assert.equal(await run(`getComputedStyle(${track}, '::after').height`), '48px',
      `${size.toUpperCase()} has a 48 px touch target`)
  }
  r=await rect()
  const touch=(type,x,y)=>page('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y}]})
  await touch('touchStart',r.x+r.width*.3,r.y+r.height/2)
  const ticksOpacity = () => run(`(async () => {
    const ticks = document.querySelector('.blank-slider__ticks');
    getComputedStyle(ticks).opacity;
    await Promise.all(ticks.getAnimations().map(animation => animation.finished));
    return getComputedStyle(ticks).opacity;
  })()`)
  assert.equal(await ticksOpacity(), '0.5', 'Touch shows ticks before any movement')
  const scrollBefore=await run('scrollY')
  await touch('touchMove',r.x+r.width*.36,r.y+r.height/2)
  await touch('touchMove',r.x+r.height/2+(r.width-r.height)*.42,r.y+r.height/2+140)
  await touch('touchEnd')
  assert.equal(await value(),.42,'Horizontal touch drag survives later vertical drift')
  assert.equal(await run('scrollY'),scrollBefore,'Drag does not become page scroll')
  await touch('touchStart',r.x+r.width*.3,r.y+r.height/2)
  await touch('touchMove',r.x+r.width*.6,r.y+r.height/2)
  await touch('touchCancel')
  assert.equal(await value(),.42,'Pointer cancellation restores value')
  assert.equal(await ticksOpacity(), '0', 'Touch cancellation hides ticks')
  r=await rect()
  const verticalScroll=await run('scrollY')
  await touch('touchStart',r.x+r.width*.3,r.y+r.height/2)
  await touch('touchMove',r.x+r.width*.3+1,r.y+r.height/2-40)
  await touch('touchMove',r.x+r.width*.3+1,r.y+r.height/2-120)
  await touch('touchEnd')
  await delay(100)
  assert.ok(await run('scrollY')>verticalScroll,'Vertical swipe on Slider scrolls the page')
  assert.equal(await value(),.42,'Vertical scroll does not change Slider value')
  for(const width of [320,375,1280]) {
    await resize(width)
    await delay(80)
    assert.ok(await run("document.documentElement.scrollWidth <= innerWidth"),'No overflow at '+width)
  }
  await page('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  r=await rect()
  await touch('touchStart',r.x+r.width*.2,r.y+r.height/2)
  await touch('touchMove',r.x+r.width+60,r.y+r.height/2)
  assert.equal(await run("getComputedStyle(document.querySelector('.blank-slider__surface')).transform"),'none','Reduced motion skips edge stretch')
  await touch('touchEnd')
  await run("document.querySelector('.blank-slider').dir='rtl'")
  r=await rect()
  await touch('touchStart',r.x+r.width*.2,r.y+r.height/2)
  await touch('touchEnd')
  assert.equal(await value(),.8,'RTL pointer mapping')
  await page('Page.navigate',{url:url.href})
  for(let i=0;i<35;i++) {
    if(await run("document.querySelectorAll('.blank-slider').length === 15").catch(()=>false))break
    await delay(100)
  }
  await page('Emulation.setTouchEmulationEnabled',{enabled:false})
  const {writeFile}=await import('node:fs/promises')
  await resize(600)
  await run("document.activeElement.blur(); window.scrollTo(0,0)")
  for(const theme of ['light','dark']) {
    await run('document.querySelector("[data-theme]").setAttribute("data-theme",'+JSON.stringify(theme)+')')
    assert.ok(await run(`(() => {
      const s=document.querySelector('.blank-slider[data-invalid]');
      const probe=document.createElement('span');
      probe.style.background='var(--blank-color-content-danger-secondary)';
      s.append(probe);
      const expected=getComputedStyle(probe).backgroundColor;
      const ticks=getComputedStyle(s.querySelector('.blank-slider__ticks > span')).backgroundColor;
      const handle=getComputedStyle(s.querySelector('.blank-slider__handle > span')).backgroundColor;
      probe.style.background=s.closest('[data-theme]').dataset.theme === 'dark'
        ? 'color-mix(in srgb, var(--blank-color-content-danger-primary) 20%, transparent)'
        : 'var(--blank-color-bg-neutral-focus)';
      const expectedHandle=getComputedStyle(probe).backgroundColor;
      probe.remove();
      return ticks===expected && handle===expectedHandle;
    })()`),'Invalid ticks and handle match their theme tokens')
    const shot=await page('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})
    await writeFile('.tmp/blank-slider-'+theme+'.png',Buffer.from(shot.data,'base64'))
  }
  const themesUrl = new URL('iframe.html?id=blank-tools-themes--default&viewMode=story', url)
  await page('Page.navigate', { url: themesUrl.href })
  const invalidPreview = "document.querySelector('.themes-preview .blank-slider[data-invalid] input[aria-invalid=true]')"
  for (let i = 0; i < 35; i++) {
    if (await run(`!!${invalidPreview}`).catch(() => false)) break
    await delay(300)
  }
  assert.ok(await run(`!!${invalidPreview}`), 'Themes preview includes an invalid Slider')
  console.log('Slider passed: surface heights, touch targets, keyboard, exact edit, mouse/touch drag, form reset, responsive widths, reduced motion, and invalid Themes preview.')
} finally {
  clearTimeout(watchdog)
  chrome.kill()
  await exited
  await rm(profile,{recursive:true,force:true})
}
