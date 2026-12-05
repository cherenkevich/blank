import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { generateApi } from './generate-api.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const docs = join(root, 'docs')
const catalog = readFileSync(join(docs, 'components.md'), 'utf8')
const errors = []
const expected = new Set()

for (const entry of readdirSync(join(root, 'src/components'), { withFileTypes: true })) {
  const { name } = entry
  const source = `src/components/${name}/${name}.tsx`
  if (!entry.isDirectory() || !existsSync(join(root, source))) continue
  expected.add(name)

  const spec = join(docs, 'components', `${name}.md`)
  const prefix = `- [${name}](components/${name}.md) · `
  const rows = catalog.split('\n').filter(line => line.startsWith(prefix))
  if (rows.length !== 1 || !rows[0].slice(prefix.length).trim()) {
    errors.push(`${name}: expected one catalog entry with a task description`)
  }
  if (!existsSync(spec)) {
    errors.push(`${name}: missing ${relative(root, spec)}`)
    continue
  }
  const contents = readFileSync(spec, 'utf8')
  for (const required of [source, source.replace(/\.tsx$/, '.stories.tsx')]) {
    if (!contents.includes(`](../../${required})`)) {
      errors.push(`${name}: missing link to ${required}`)
    }
  }
  for (const heading of ['Purpose and when to use', 'Verification']) {
    if (!contents.split('\n').includes(`## ${heading}`)) {
      errors.push(`${name}: missing section "${heading}"`)
    }
  }
}

for (const [, name] of catalog.matchAll(/^[-*] \[[^\]]+\]\(components\/([^/)]+)\.md\)/gm)) {
  if (!expected.has(name)) errors.push(`${name}: unexpected component in catalog`)
}
for (const file of readdirSync(join(docs, 'components'))) {
  if (file.endsWith('.md') && !expected.has(file.slice(0, -3))) {
    errors.push(`${file}: specification has no matching component`)
  }
}

const markdownBody = contents => contents.replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*$/gm, '')
const anchors = new Map()

function headingIds(file) {
  if (!anchors.has(file)) {
    const used = new Set()
    for (const [, heading] of markdownBody(readFileSync(file, 'utf8')).matchAll(/^#{1,6} (.+)$/gm)) {
      const base = heading.replace(/\s+#+$/, '').toLowerCase()
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replaceAll(' ', '-')
      let id = base
      for (let suffix = 1; used.has(id); suffix++) id = `${base}-${suffix}`
      used.add(id)
    }
    anchors.set(file, used)
  }
  return anchors.get(file)
}

const documents = ['DESIGN.md', 'AGENTS.md', 'README.md'].map(file => join(root, file))
for (const file of readdirSync(docs, { recursive: true })) {
  if (file.endsWith('.md')) documents.push(join(docs, file))
}
for (const file of documents) {
  const contents = markdownBody(readFileSync(file, 'utf8'))
  for (const [, destination] of contents.matchAll(/\]\((<[^>]+>|[^\s)]+)\)/g)) {
    const target = destination.replace(/^<|>$/g, '')
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue
    const [path, anchor] = target.split('#')
    const linked = path ? resolve(dirname(file), decodeURIComponent(path)) : file
    if (!existsSync(linked)) {
      errors.push(`${relative(root, file)}: broken link to ${target}`)
    } else if (anchor && linked.endsWith('.md') && !headingIds(linked).has(decodeURIComponent(anchor))) {
      errors.push(`${relative(root, file)}: missing heading at ${target}`)
    }
  }
}

try {
  const { files, warnings } = generateApi()
  const directory = join(docs, 'api')
  for (const [file, contents] of files) {
    const path = join(directory, file)
    if (!existsSync(path)) {
      errors.push(`docs/api/${file}: missing generated API. Run npm run docs:api.`)
    } else if (readFileSync(path, 'utf8') !== contents) {
      errors.push(`docs/api/${file}: stale generated API. Run npm run docs:api.`)
    }
  }
  if (existsSync(directory)) {
    for (const file of readdirSync(directory)) {
      if (file.endsWith('.json') && !files.has(file)) errors.push(`docs/api/${file}: unexpected generated API`)
    }
  }
  for (const warning of warnings) console.warn(`Warning: ${warning}`)
} catch (error) {
  errors.push(error.message)
}

if (errors.length) {
  process.exitCode = 1
  console.error(errors.join('\n'))
} else {
  console.log(`Component documentation checks passed (${expected.size} specifications, ${documents.length} Markdown files).`)
}
