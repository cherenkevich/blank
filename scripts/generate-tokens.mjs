import { readFileSync, writeFileSync } from 'node:fs'
import { cssName } from '../src/tokens/css-name.mjs'

const directory = new URL('../src/tokens/', import.meta.url)
const { collections } = JSON.parse(readFileSync(new URL('figma.variables.json', directory), 'utf8'))
const variables = new Map(collections.flatMap(collection =>
  collection.variables.map(variable => [variable.id, { ...variable, collection }]),
))

function formatValue(variable, value) {
  if (value?.type === 'VARIABLE_ALIAS') {
    const target = variables.get(value.id)
    if (!target || target.type !== variable.type) {
      throw new Error(`Invalid alias for ${variable.name}: ${value.id}`)
    }
    return `var(${cssName(target)})`
  }

  switch (variable.type) {
    case 'COLOR': {
      if ('color' in value) {
        const color = formatValue(variable, value.color)
        const opacity = formatValue({ ...variable, type: 'FLOAT', scopes: ['OPACITY'] }, value.opacity)
        return `color-mix(in srgb, ${color} calc(${opacity} * 100%), transparent)`
      }
      const { r, g, b, a = 1 } = value
      if (![r, g, b, a].every(Number.isFinite)) throw new Error(`Invalid color: ${variable.name}`)
      return `color(srgb ${r} ${g} ${b} / ${a})`
    }
    case 'STRING':
      return JSON.stringify(value)
    case 'FLOAT':
      if (variable.scopes.includes('OPACITY')) return String(value / 100)
      if (variable.scopes.includes('FONT_WEIGHT')) return String(value)
      return `${Number(value.toFixed(6))}px`
    default:
      throw new Error(`Unsupported variable type: ${variable.type}`)
  }
}

function declarations(collection, modeId) {
  return collection.variables.map(variable => {
    const value = variable.valuesByMode[modeId]
    if (value === undefined) throw new Error(`Missing value for ${variable.name} in mode ${modeId}`)
    const name = cssName(variable)
    // Web adjustment for the half-pixel separator. Preserve the Figma snapshot.
    const webValue = name === '--blank-color-border-separator'
      ? { ...value, opacity: 80 }
      : value
    return `  ${name}: ${formatValue(variable, webValue)};`
  }).join('\n')
}

const names = [...variables.values()].map(cssName)
if (new Set(names).size !== names.length) throw new Error('Duplicate CSS token name')

const defaults = collections.map(collection => declarations(collection, collection.defaultModeId))
const overrides = collections.flatMap(collection => {
  if (collection.modes.length === 1) return []
  return collection.modes.map(({ name, modeId }) =>
    `[data-theme="${name.toLowerCase()}"] {\n${declarations(collection, modeId)}\n}`,
  )
})

const css = [
  '/* Generated from figma.variables.json by npm run tokens:generate. */',
  `:root {\n${defaults.join('\n')}\n}`,
  ...overrides,
].join('\n\n') + '\n'
const output = new URL('tokens.css', directory)
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== css) throw new Error('Token CSS is stale. Run npm run tokens:generate.')
} else {
  writeFileSync(output, css)
}
