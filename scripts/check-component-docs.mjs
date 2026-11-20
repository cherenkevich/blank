import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const componentsPath = join(root, 'src/components')
const design = readFileSync(join(root, 'DESIGN.md'), 'utf8')
const index = design.split(/^## Implementation notes\s*$/m)[1] ?? ''
const errors = []

for (const entry of readdirSync(componentsPath, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue

  const { name } = entry
  const source = `src/components/${name}/${name}.tsx`
  if (!existsSync(join(root, source))) continue

  const slug = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  const note = `docs/components/${slug}.md`
  const indexed = index.split('\n').some(line => {
    const prefix = `- [${name}](${note}) · `
    return line.startsWith(prefix) && line.slice(prefix.length).trim()
  })
  if (!indexed) errors.push(`${name}: missing task description in DESIGN.md`)

  const notePath = join(root, note)
  if (!existsSync(notePath)) {
    errors.push(`${name}: missing ${note}`)
    continue
  }

  // Separator has a short index description and a reference note.
  if (name === 'Separator') continue

  const contents = readFileSync(notePath, 'utf8')
  const contract = contents.split(/^## Usage contract\s*$/m)[1]?.split(/^## /m)[0]
  if (!contract?.trim()) {
    errors.push(`${note}: missing Usage contract`)
    continue
  }

  const targets = Array.from(contract.matchAll(/\]\(([^)]+)\)/g), ([, target]) => target)
  const relativeSource = `../../${source}`
  for (const required of [relativeSource, relativeSource.replace(/\.tsx$/, '.stories.tsx')]) {
    if (!targets.includes(required)) errors.push(`${note}: missing link to ${required}`)
  }

  for (const target of targets) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue
    const [path, anchor] = target.split('#')
    const linkedPath = path ? resolve(dirname(notePath), path) : notePath

    if (!existsSync(linkedPath)) {
      errors.push(`${note}: broken link to ${target}`)
    } else if (anchor && linkedPath.endsWith('.md')) {
      const headings = Array.from(readFileSync(linkedPath, 'utf8').matchAll(/^#{1,6} (.+)$/gm),
        ([, heading]) => heading.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-'))
      if (!headings.includes(anchor)) errors.push(`${note}: missing heading at ${target}`)
    }
  }
}

if (errors.length) {
  process.exitCode = 1
  console.error(errors.join('\n'))
} else {
  console.log('Component documentation checks passed.')
}
