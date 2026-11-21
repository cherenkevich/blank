import { readFile, writeFile } from 'node:fs/promises'

const original = "        // Don't drag if there's highlighted text"
const patched = `        // The Blank drawer header can start an upward drag without scrolling its body.
        if (direction === 'bottom' && !snapPoints && element.closest('[data-blank-drawer-drag-header]')) {
            return true;
        }
${original}`

for (const entry of ['index.mjs', 'index.js']) {
  const file = new URL(`../node_modules/vaul/dist/${entry}`, import.meta.url)
  const source = await readFile(file, 'utf8')
  if (source.includes(patched)) continue

  if (source.indexOf(original) === -1 || source.indexOf(original) !== source.lastIndexOf(original)) {
    throw new Error(`Could not locate the Drawer drag guard in Vaul's ${entry}. Review the patch after upgrading Vaul.`)
  }
  await writeFile(file, source.replace(original, () => patched))
}
