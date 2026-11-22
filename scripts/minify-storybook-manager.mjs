import { readFile, writeFile } from 'node:fs/promises'
import { transform } from 'esbuild'

const manager = new URL('../storybook-static/sb-manager/', import.meta.url)
const entryPoints = ['globals-runtime.js', 'runtime.js']

await Promise.all(entryPoints.map(async filename => {
  const file = new URL(filename, manager)
  const source = await readFile(file, 'utf8')
  const { code } = await transform(source, {
    sourcefile: filename,
    format: 'esm',
    minify: true,
    legalComments: 'inline',
  })
  await writeFile(file, code)
}))
