import assert from 'node:assert/strict'
import { cutLabels, orderCuts } from '../src/tools/fonts/cutOrder.ts'
import { library, previewCuts, readingStyle } from '../src/tools/fonts/model.ts'

const sample = {
  group: 'Test', widthClass: 5, version: '1', format: 'OTF', weight: 400, slant: 'normal', style: 'Regular',
  axes: {}, features: ['kern'], ranges: 'U+0020–007E', title: 'GT America Mono',
}
const groups = {
  'Attila Sans': ['Attila Sans Classic Basic', 'Attila Sans Sharp Basic', 'Attila Sans Uniform Basic'],
  Druk: ['Druk', 'Druk Cond', 'Druk Text Wide', 'Druk Condensed Super', 'Druk XCondensed Super', 'Druk XXCondensed Super'],
  'GT Alpina': ['GT Alpina', 'GT Alpina Fine'],
  'GT America Mono': ['GT America Mono', 'GT America Mono Italic VF', 'GT America Mono Upright VF'],
  'Domaine Sans': ['Domaine Sans Display', 'Domaine Sans Text', 'Domaine Sans Fine'],
  'Founders Grotesk': ['Founders Grotesk', 'Founders Grotesk X-Condensed'],
  'Söhne': ['Söhne', 'Söhne Breit', 'Söhne Schmal'],
  Tiempos: ['Tiempos Fine', 'Tiempos Text', 'Tiempos Text Semibold'],
  'CoFo Sans Mono': ['CoFo Sans Mono', 'CoFo Sans Mono VF'],
  'Scotch Modern': ['Scotch Micro', 'Scotch Modern', 'Scotch Modern Display'],
  'Futura New': ['Futura New', 'Futura New Cond'],
  Spectral: ['Spectral', 'Spectral SC'],
}
for (const name of ['Söhne Mono', 'Founders Grotesk Mono', 'CoFo Sans', 'CoFo Sans Semi-Mono', 'CoFo Sans Pixel']) groups[name] = [name]

const [families] = library(Object.values(groups).flat().map(title => ({ ...sample, title })))
assert.equal(families.length, Object.keys(groups).length)
for (const family of families) assert.deepEqual(family.originals.sort(), groups[family.title].sort())

assert.deepEqual(previewCuts(families.find(family => family.title === 'Attila Sans').styles).map(cut => cut.name).sort(), groups['Attila Sans'])

const vf = { ...sample, title: 'GT America Mono Upright VF', axes: { wght: { min: 300, max: 800, default: 400 } } }
const italic = { ...sample, slant: 'italic', style: 'Italic' }
const web = { ...sample, format: 'WOFF2' }
const visible = (...entries) => library(entries).flat().flatMap(family => family.styles)
assert.deepEqual(visible(sample, web), [sample])
assert.deepEqual(visible(web, vf, sample), [vf])
assert.deepEqual(visible(italic, vf), [italic, vf])
assert.deepEqual(visible(italic, { ...vf, title: 'GT America Mono Italic VF', slant: 'italic' }).length, 1)
for (const extra of [{ widthClass: 3 }, { version: '2' }, { weight: 900 }, { style: 'Condensed' }, { title: 'GT America Mono Text' },
  { features: ['kern', 'smcp'] }, { ranges: 'U+0020–04FF' }, { group: 'Other' }]) {
  assert.equal(visible({ ...sample, ...extra }, vf).length, 2)
}
assert.equal(visible(web, { ...sample, style: 'Bold', weight: 700 }).length, 2)
assert.equal(visible(sample, { ...vf, format: 'WOFF' }).length, 2)
console.log('Font grouping and file preferences passed')

for (const root of ['IBM Plex', 'Input', 'Geist']) {
  const names = [root, root + ' Sans', root + ' Serif', root + ' Mono']
  for (const shared of [false, true]) {
    const entries = names.map(name => ({
      ...sample, family: name, preferred: shared ? root : name, title: shared ? root : name,
    }))
    const [group] = library(entries)
    assert.deepEqual(group.map(row => row.title).sort(), [...names].sort())
  }
}
console.log('Separate Sans, Serif and Mono branches passed')

const cut = (title, overrides = {}) => ({ ...sample, title, ...overrides })
const text = cut('Forma DJR Text')
const normal = cut('Example Sans')
const narrow = cut('Example Sans Condensed')
assert.equal(readingStyle([cut('Forma DJR Banner'), cut('Forma DJR Display'), text]), text)
assert.equal(readingStyle([narrow, normal]), normal)
assert.equal(readingStyle([cut('Example Sans', { widthClass: 3 }), normal]), normal)
assert.equal(readingStyle([cut('Example Sans', { style: 'Extended Regular' }), normal]), normal)
assert.equal(readingStyle([narrow]), narrow)
assert.equal(readingStyle([cut('Forma DJR Text', { slant: 'italic' }), text]), text)
const variable = cut('Forma DJR', { axes: { opsz: { min: 8, max: 72 }, wdth: { min: 75, max: 125 } } })
assert.equal(readingStyle([cut('Forma DJR Display'), variable]), variable)
console.log('Reading preview optical size and width passed')

const william = cut('William Text Std')
const ornaments = cut(william.title, { style: 'Ornaments' })
assert.equal(readingStyle([ornaments, william]), william)
assert.equal(readingStyle([cut(william.title, { path: 'WilliamTextStd-Dingbats.otf' }), william]), william)
assert.equal(readingStyle([cut(william.title, { ranges: 'U+2700–27BF' }), william]), william)
assert.equal(readingStyle([ornaments]), ornaments)
console.log('Text preferred over ornaments passed')

const cuts = titles => previewCuts(titles.map(title => ({ ...sample, title }))).map(cut => cut.name)
assert.deepEqual(cuts(groups.Tiempos), ['Tiempos Text', 'Tiempos Fine'])
assert.deepEqual(cuts(groups['GT America Mono']), ['GT America Mono'])
assert.deepEqual(cuts(['Lyon Display', 'Lyon Text', 'Lyon Text Bold Italic']), ['Lyon Text', 'Lyon Display'])
assert.deepEqual(cuts(['Druk Cond Cy', 'Druk Condensed Cyr Super', 'Druk Text Wide Cyr']).sort(),
  ['Druk Condensed', 'Druk Text Wide'])

// No catalogue entry is needed for a design named in IDs 1 and 17.
function inferredCuts(title, rows) {
  return previewCuts(rows.map(([style, suffix, weight = 400, widthClass = 5]) => ({
    ...sample, title, preferred: title, family: [title, suffix].filter(Boolean).join(' '),
    style, weight, widthClass, slant: style.endsWith('Italic') ? 'italic' : 'normal',
  }))).map(cut => cut.name).sort()
}
assert.deepEqual(inferredCuts('Fit', [
  ['Regular', ''], ['Skyline', 'Skyline'], ['Ultra Extended', 'Ultra Extended'],
]), ['Fit', 'Fit Skyline', 'Fit Ultra Extended'])
assert.deepEqual(inferredCuts('Example', [
  ['Round Regular', 'Round'], ['Round Bold Italic', 'Round', 700],
  ['Round Shine Black', 'Round Shine Black', 900], ['Round Black', 'Round Black', 900],
  ['Stencil Regular', 'Stencil'], ['Stencil Light', 'Stencil Light', 300],
]), ['Example Round', 'Example Round Shine', 'Example Stencil'])
assert.deepEqual(inferredCuts('Partial', [
  ['Compact Bold', 'Compact', 700, 4], ['Pro Regular', 'Pro', 400, 5],
]), ['Partial Compact', 'Partial Pro'])
assert.deepEqual(inferredCuts('Example', [
  ['Regular', ''], ['Italic', ''], ['Bold', 'Bold', 700], ['Text', 'Text', 450], ['G2', 'G2'],
]), ['Example'])
assert.deepEqual(inferredCuts('Example', [
  ['Cn Rg', 'Cn Rg'], ['Cn Bd', 'Cn Bd', 700], ['Std Rg', 'Std Rg'], ['Std Bd', 'Std Bd', 700],
]), ['Example', 'Example Condensed'])
console.log('Subfamily design detection passed')

function orderedNames(title, names) {
  return orderCuts(title, names.map(([name, widthClass = 5]) => ({ name, item: { widthClass } }))).map(cut => cut.name)
}
assert.deepEqual(orderedNames('A', [['A Text'], ['A Pro'], ['A']]), ['A', 'A Pro', 'A Text'])
assert.deepEqual(orderedNames('A', [['A Text'], ['A PRO'], ['A Pro Wide']]), ['A PRO', 'A Text', 'A Pro Wide'])
assert.deepEqual(orderedNames('Gimlet', [['Gimlet Text'], ['Gimlet Micro Compressed'], ['Gimlet']]),
  ['Gimlet', 'Gimlet Text', 'Gimlet Micro Compressed'])
assert.deepEqual(orderedNames('Fern', [['Fern Text'], ['Fern'], ['Fern Micro']]), ['Fern', 'Fern Text', 'Fern Micro'])
assert.deepEqual(orderedNames('A', [['A Display'], ['A Text'], ['A Micro'], ['A Text Wide'], ['A Text Compressed'], ['A Deck'], ['A Caption']]),
  ['A Text', 'A Micro', 'A Caption', 'A Text Compressed', 'A Text Wide', 'A Deck', 'A Display'])
assert.deepEqual(orderedNames('A', [['A Round'], ['A Wide', 6], ['A Extended', 8], ['A Expanded', 7], ['A Brush']]),
  ['A Wide', 'A Expanded', 'A Extended', 'A Brush', 'A Round'])
assert.deepEqual(orderedNames('Guardian Egyptian', [['Guardian Egyptian'], ['Guardian Text Egyptian']]),
  ['Guardian Egyptian', 'Guardian Text Egyptian'])
assert.deepEqual(orderedNames('A', [['A Micro'], ['A Text Wide'], ['A']]), ['A', 'A Micro', 'A Text Wide'])
console.log('Optical size and width order passed')

assert.deepEqual(cutLabels('William Pro', ['William Text Pro', 'William Subhead Pro', 'William Display Pro']),
  ['Text', 'Subhead', 'Display'])
assert.deepEqual(cutLabels('Guardian Egyptian', ['Guardian Egyptian', 'Guardian Text Egyptian', 'Guardian Sans']),
  ['Guardian Egyptian', 'Text', 'Guardian Sans'])
assert.deepEqual(cutLabels('GT America', ['GT America X-Condensed', 'GT Americana']), ['X-Condensed', 'GT Americana'])
assert.deepEqual(cutLabels('Example Pro', ['Example Pro Text', 'Example Text Pro']), ['Example Pro Text', 'Example Text Pro'])
console.log('Cut labels passed')
