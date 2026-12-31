import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

// Pass a single-family folder and its expected image count.
const [, , folder, count] = process.argv
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } })
  page.setDefaultTimeout(15000)
  await page.goto((process.env.STORYBOOK_URL || 'http://127.0.0.1:6006') + '/iframe.html?id=blank-tools-fonts--default&viewMode=story')
  await page.getByRole('button', { name: 'Open folder' }).waitFor()
  await page.locator('input[webkitdirectory]').setInputFiles(resolve(folder))
  await page.getByRole('button', { name: 'Examples', exact: true }).click()
  assert.match(await page.locator('.fp-family').first().innerText(), /Examples/)
  await page.locator('.fp-family .blank-list-item__action').first().click()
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
