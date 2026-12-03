import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { transform } from 'esbuild'

const manager = resolve(process.env.STORYBOOK_OUTPUT_DIR || 'storybook-static', 'sb-manager')
const entryPoints = ['globals-runtime.js', 'runtime.js']

await Promise.all(entryPoints.map(async filename => {
  const file = resolve(manager, filename)
  const source = await readFile(file, 'utf8')
  const { code } = await transform(source, {
    sourcefile: filename,
    format: 'esm',
    minify: true,
    legalComments: 'inline',
  })
  await writeFile(file, code)
}))
