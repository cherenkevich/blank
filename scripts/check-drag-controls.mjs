import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const browser = process.env.CHROMIUM_BIN
if (!browser) throw new Error('Set CHROMIUM_BIN to a Chromium or Chrome executable.')
const origin = process.argv[2] ?? 'http://localhost:6006'
const url = new URL('iframe.html?id=blank-components-segments--variants&viewMode=story', origin.replace(/\/?$/, '/'))
const profile = await mkdtemp(join(tmpdir(), 'blank-gesture-check-'))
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

  await resize(375)
  await page('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
  const touch=async(type,x,y)=>{
    await page('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
    await delay(35)
  }
  for(let i=0;i<35;i++){
    if(await run("!!document.querySelector('.blank-segments')").catch(()=>false))break
    await delay(150)
  }
  const groupCount=await run("document.querySelectorAll('.blank-segments').length")
  assert.equal(groupCount,15,'All Segments variants loaded')
  let checked=0
  for(let index=0;index<groupCount;index++) {
    for(const source of ['button','.blank-segments__label','.blank-segments__subline','.blank-badge-marker','.blank-segments__icon']) {
      const points=await run(`(() => {
        const group=document.querySelectorAll('.blank-segments')[${index}];
        window.gestureGroup=group;
        const tabs=[...group.querySelectorAll('button:enabled')];
        const selected=group.querySelector('[aria-selected=true]');
        const target=tabs.find(t=>t!==selected);
        const source=${JSON.stringify(source)}==='button'?selected:selected?.querySelector(${JSON.stringify(source)});
        if(!source || !target)return null;
        group.scrollIntoView({block:'center'});
        const r=source.getBoundingClientRect(),t=target.getBoundingClientRect();
        const x=r.x+r.width/2,y=r.y+r.height/2;
        return {x,y,targetX:t.x+t.width/2,id:target.id,scroll:scrollY,
          buttonTarget:document.elementFromPoint(x,y)===selected};
      })()`)
      if(!points)continue
      assert.ok(points.buttonTarget,'Tab owns hit testing for '+source+' in group '+index)
      await touch('touchStart',points.x,points.y)
      await touch('touchMove',(points.x+points.targetX)/2,points.y)
      await touch('touchMove',points.targetX,points.y+150)
      await touch('touchEnd')
      assert.equal(await run("window.gestureGroup.querySelector('[aria-selected=true]').id"),points.id,'Segments retains drag from '+source+' in group '+index)
      assert.equal(await run('scrollY'),points.scroll,'No page scroll from '+source+' in group '+index)
      assert.equal(await run("getComputedStyle(window.gestureGroup).touchAction"),'pan-y pinch-zoom')
      checked++
    }
  }
  assert.ok(checked>=30,'Icon, text, subline and marker start positions covered')
  console.log('Segments off-surface drag scenarios checked:',checked)
  const tapTarget=await run(`(() => {
    const tab=window.gestureGroup.querySelector('button:enabled[aria-selected=false]');
    const r=tab.getBoundingClientRect();
    return {id:tab.id,x:r.x+r.width/2,y:r.y+r.height/2};
  })()`)
  await touch('touchStart',tapTarget.x,tapTarget.y)
  await touch('touchEnd')
  assert.equal(await run("window.gestureGroup.querySelector('[aria-selected=true]').id"),tapTarget.id,'Unselected tabs retain native tap activation')
  // Vertical intent on a selected segment scrolls instead of moving it.
  const vertical=await run(`(() => {
    document.body.style.paddingBottom='700px';
    const g=document.querySelectorAll('.blank-segments')[5];
    g.scrollIntoView({block:'center'});
    window.gestureGroup=g;
    const t=g.querySelector('[aria-selected=true]');
    const r=t.getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2,id:t.id,scroll:scrollY,direction:scrollY>100?1:-1};
  })()`)
  await touch('touchStart',vertical.x,vertical.y)
  await touch('touchMove',vertical.x+1,vertical.y+40*vertical.direction)
  await touch('touchMove',vertical.x+1,vertical.y+120*vertical.direction)
  await touch('touchEnd')
  await delay(100)
  assert.notEqual(await run('scrollY'),vertical.scroll,'Vertical swipe starting on Segments scrolls')
  assert.equal(await run("window.gestureGroup.querySelector('[aria-selected=true]').id"),vertical.id,'Vertical swipe leaves selection unchanged')
  const toggleURL=new URL(url)
  toggleURL.searchParams.set('id','blank-components-toggle--variants')
  await page('Page.navigate',{url:toggleURL.href})
  for(let i=0;i<35;i++){
    if(await run("!!document.querySelector('.blank-toggle')").catch(()=>false))break
    await delay(150)
  }
  const toggle=await run(`(() => {
    const input=document.querySelector('.blank-toggle__input:enabled');
    input.scrollIntoView({block:'center'});
    const r=input.getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2,scroll:scrollY};
  })()`)
  await touch('touchStart',toggle.x,toggle.y)
  await touch('touchMove',toggle.x+12,toggle.y)
  await touch('touchMove',toggle.x+60,toggle.y+150)
  await touch('touchEnd')
  assert.ok(await run("document.querySelector('.blank-toggle__input:enabled').checked"),'Toggle drag remains active after vertical drift')
  assert.equal(await run('scrollY'),toggle.scroll,'Toggle track does not initiate page scroll')
  await run("document.querySelector('.blank-toggle__input:enabled').click()")
  assert.equal(await run("document.querySelector('.blank-toggle__input:enabled').checked"),false,'Toggle native click preserved')
  await run("document.body.style.paddingBottom='900px'")
  const toggleScroll=await run('scrollY')
  await touch('touchStart',toggle.x,toggle.y)
  await touch('touchMove',toggle.x+1,toggle.y-40)
  await touch('touchMove',toggle.x+1,toggle.y-120)
  await touch('touchEnd')
  await delay(100)
  assert.ok(await run('scrollY')>toggleScroll,'Vertical swipe on Toggle scrolls')
  assert.equal(await run("document.querySelector('.blank-toggle__input:enabled').checked"),false,'Vertical scroll leaves Toggle unchanged')
  // A gesture beginning outside the track remains a page scroll.
  await page('Page.navigate',{url:url.href})
  for(let i=0;i<35;i++){
    if(await run("!!document.querySelector('.blank-segments')").catch(()=>false))break
    await delay(150)
  }
  await run('scrollTo(0,0)')
  await touch('touchStart',5,600)
  await touch('touchMove',5,450)
  await touch('touchMove',5,220)
  await touch('touchEnd')
  await delay(150)
  assert.ok(await run('scrollY>0'),'Page still scrolls outside drag surfaces')
  console.log('Gesture checks passed: Segments and Toggle retain horizontal control outside their bounds, no page-scroll cancellation, native clicks preserved, and surrounding page scroll works.')
} finally {
  clearTimeout(watchdog)
  chrome.kill()
  await exited
  await rm(profile,{recursive:true,force:true})
}
