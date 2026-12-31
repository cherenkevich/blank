import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

// Pass a folder and the expected image count for its first illustrated family.
const [, , folder, count] = process.argv
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } })
  page.setDefaultTimeout(15000)
  await page.goto((process.env.STORYBOOK_URL || 'http://127.0.0.1:6006') + '/iframe.html?id=blank-tools-fonts--default&viewMode=story')
  await page.getByRole('button', { name: 'Open folder' }).waitFor()
  await page.locator('input[webkitdirectory]').setInputFiles(resolve(folder))
  const rescan = page.getByRole('button', { name: 'Rescan', exact: true })
  await rescan.waitFor()
  assert.equal(await rescan.getAttribute('data-icon-only'), 'true')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.getByRole('link', { name: 'examples', exact: true }).first().click()
  await page.locator('.fp-examples').waitFor()
  await page.locator('.fp-examples img:visible').first().evaluate(img => img.decode())
  await page.getByRole('link', { name: 'Fonts', exact: true }).first().click()
  await page.getByRole('navigation', { name: 'Font library' }).waitFor()
  await page.getByRole('button', { name: 'Examples', exact: true }).click()
  assert.match(await page.locator('.fp-family').first().innerText(), /Examples/)
  await page.locator('.fp-family .blank-list-item__action').first().click()
  if (await page.getByRole('button', { name: 'Next font' }).isVisible()) {
    const initial = page.url()
    await page.getByRole('button', { name: 'Next font' }).click()
    await page.waitForURL(url => url.href !== initial)
    await page.getByRole('button', { name: 'Previous font' }).click()
    await page.waitForURL(initial)
    console.log('next and previous font')
  }
  for (const phase of ['import', 'reload']) {
    if (phase === 'reload') await page.reload()
    await page.locator(".fp-gallery").first().scrollIntoViewIfNeeded()
    const images = page.locator('.fp-gallery img:visible')
    await images.first().waitFor()
    assert.equal(await images.count(), Number(count))
    await images.first().evaluate(img => img.decode())
    assert.ok(await images.first().evaluate(img => img.getBoundingClientRect().right <= innerWidth))
    console.log(phase, count, 'images')
  }
} finally {
  await browser.close()
}
