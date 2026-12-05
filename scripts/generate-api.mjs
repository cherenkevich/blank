import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript-api'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = join(root, 'docs/api')
const sorted = values => [...new Set(values)].sort()
const sortedLiterals = values => [...new Set(values)].sort((a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a) < String(b) ? -1 : Number(String(a) > String(b))
})
const json = value => JSON.stringify(value, null, 2) + '\n'
const intrinsic = /^ComponentProps(?:WithRef|WithoutRef)?$/
const flags = ts.TypeFormatFlags.NoTruncation
// The checker sometimes prints an absolute import for inherited event types.
const portable = text => text.replace(/import\("([^"]+)"\)/g, (original, path) => {
  const normalized = path.replaceAll('\\', '/')
  const modules = normalized.split('/node_modules/').at(-1)
  if (modules !== normalized) {
    return `import("${modules.replace(/^@types\//, '').replace(/\/index$/, '')}")`
  }
  return resolve(path) === path ? `import("${relative(root, path).replaceAll('\\', '/')}")` : original
})
const tags = (node, name) => node ? ts.getJSDocTags(node).filter(tag => tag.tagName.text === name) : []
const comment = tag => typeof tag.comment === 'string' ? tag.comment : ts.getTextOfJSDocComment(tag.comment)
const parts = type => type.isUnion() ? type.types : [type]
const present = type => parts(type).filter(part => !(part.flags & ts.TypeFlags.Undefined))
const literal = type => {
  if (type.isLiteral()) return type.value
  if (type.flags & ts.TypeFlags.BooleanLiteral) return type.intrinsicName === 'true'
  if (type.flags & ts.TypeFlags.Null) return null
}
const allowed = type => {
  const values = present(type).map(literal)
  return values.length && values.every(value => value !== undefined) ? sortedLiterals(values) : null
}


function aggregateType(definitions) {
  const types = sorted(definitions.map(prop => prop.type))
  if (types.length === 1) return types[0]

  const members = new Set()
  for (const type of types) {
    const file = ts.createSourceFile('prop.ts', `type Prop = ${type}`, ts.ScriptTarget.Latest)
    const expression = file.statements[0].type
    const alternatives = ts.isUnionTypeNode(expression) ? expression.types : [expression]
    for (const member of alternatives) {
      const text = member.getText(file)
      const needsParens = ts.isFunctionTypeNode(member) || ts.isConstructorTypeNode(member) ||
        ts.isConditionalTypeNode(member)
      members.add(needsParens ? `(${text})` : text)
    }
  }
  return [...members].join(' | ')
}

function defaultValue(expression) {
  if (expression === null) return { default: null }
  const file = ts.createSourceFile('default.ts', `(${expression})`, ts.ScriptTarget.Latest)
  function read(node) {
    if (ts.isStringLiteral(node)) return node.text
    if (ts.isNumericLiteral(node)) return Number(node.text)
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false
    if (ts.isObjectLiteralExpression(node) && node.properties.every(ts.isPropertyAssignment)) {
      const entries = node.properties.map(({ name, initializer }) => [
        ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : undefined,
        read(initializer),
      ])
      if (entries.every(entry => entry.every(value => value !== undefined))) return Object.fromEntries(entries)
    }
  }
  const node = file.statements[0]?.expression?.expression
  const value = node && read(node)
  return value === undefined ? { default: null, defaultExpression: expression } : { default: value }
}

function reactNode(node) {
  if (!node) return false
  if (ts.isParenthesizedTypeNode(node)) return reactNode(node.type)
  if (ts.isUnionTypeNode(node)) return node.types.some(reactNode)
  return ts.isTypeReferenceNode(node) && /^(?:React\.)?ReactNode$/.test(node.typeName.getText())
}

function styling(folder, spec) {
  const files = readdirSync(folder)
  const code = files.filter(file => file.endsWith('.tsx') && !file.endsWith('.stories.tsx'))
    .map(file => readFileSync(join(folder, file), 'utf8')).join('\n')
  const styles = new Set(files.filter(file => file.endsWith('.css')).map(file => join(folder, file)))
  for (const [, path] of code.matchAll(/^import ['"](\.[^'"]+\.css)['"]/gm)) styles.add(resolve(folder, path))
  const localCss = readStyles([...styles].filter(file => dirname(file) === folder))
  const sharedCss = readStyles([...styles].filter(file => dirname(file) !== folder))
  const data = css => [...css.matchAll(/\[\s*(data-[\w-]+)/g)].map(match => match[1])
  const documentedHooks = [
    ...spec.matchAll(/\b(?:set|override|pass|supply)\s+`(--[\w-]+)`/gi),
    ...spec.matchAll(/\bhost's\s+`(--[\w-]+)`\s+when supplied/gi),
    ...spec.matchAll(/\breads\s+`(--[\w-]+)`[^\n]*?sets the contextual value/gi),
  ]
  const consumed = new Set([...(localCss + '\n' + sharedCss).matchAll(/var\(\s*(--[\w-]+)/g)].map(match => match[1]))
  return {
    customProperties: sorted(documentedHooks.map(match => match[1]).filter(name => consumed.has(name))),
    dataAttributes: sorted([...data(localCss), ...data(sharedCss).filter(name => code.includes(name))]),
  }
}

function readStyles(files) {
  return files.map(file => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')).join('\n')
}

export function generateApi() {
  const specs = readdirSync(join(root, 'docs/components')).filter(file => file.endsWith('.md')).sort()
  const sources = specs.map(file => `src/components/${basename(file, '.md')}/${basename(file, '.md')}.tsx`)
  const config = ts.readConfigFile(join(root, 'tsconfig.app.json'), ts.sys.readFile)
  if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'))
  // Strict null checks keep optional never distinct from optional literal values.
  const { options, errors } = ts.convertCompilerOptionsFromJson(config.config.compilerOptions, root)
  if (errors.length) throw new Error(ts.flattenDiagnosticMessageText(errors[0].messageText, '\n'))
  const program = ts.createProgram(sources.map(source => join(root, source)), { ...options, strictNullChecks: true })
  const checker = program.getTypeChecker()
  const files = new Map()
  const warnings = []

  function property(symbol, location, defaults) {
    const name = symbol.getName()
    const declarations = symbol.declarations ?? checker.getRootSymbols(symbol).flatMap(root => root.declarations ?? [])
    const types = sorted(declarations.flatMap(declaration => declaration.type ? [declaration.type.getText()] : []))
    const type = checker.getTypeOfSymbolAtLocation(symbol, location)
    const signatures = present(type).flatMap(part => part.getCallSignatures())
    const defaultTag = declarations.filter(node => node.getSourceFile().fileName.startsWith(join(root, 'src')))
      .flatMap(node => tags(node, 'default')).at(0)
    const expression = defaults ? (defaultTag ? comment(defaultTag) : defaults.get(name) ?? null) : null
    return {
      name,
      type: types.join(' & ') || present(type).map(part => portable(checker.typeToString(part, location, flags))).join(' | '),
      required: !(symbol.flags & ts.SymbolFlags.Optional),
      allowedValues: allowed(type),
      ...defaultValue(expression),
      expression,
      description: ts.displayPartsToString(symbol.getDocumentationComment(checker)) || null,
      callbacks: sorted(signatures.map(signature => portable(checker.signatureToString(signature, location, flags, ts.SignatureKind.Call)))),
      slot: declarations.some(node => reactNode(node.type)),
    }
  }

  function describeBranch(type, location, defaults) {
    const properties = []
    const forbidden = []
    const discriminants = {}
    for (const symbol of type.getProperties()) {
      if (!present(checker.getTypeOfSymbolAtLocation(symbol, location)).some(part => !(part.flags & ts.TypeFlags.Never))) {
        forbidden.push(symbol.getName())
        continue
      }
      const prop = property(symbol, location, defaults)
      if (prop.allowedValues?.length === 1) {
        discriminants[prop.name] = { values: prop.allowedValues, required: prop.required }
      }
      properties.push(prop)
    }
    return {
      required: sorted(properties.filter(prop => prop.required).map(prop => prop.name)),
      forbidden: sorted(forbidden),
      discriminants,
      properties,
    }
  }

  function nativeTypes(node, branch, seen = new Set()) {
    if (!node || seen.has(node)) return []
    seen.add(node)
    if (ts.isParenthesizedTypeNode(node)) return nativeTypes(node.type, branch, seen)
    if (ts.isUnionTypeNode(node) || ts.isIntersectionTypeNode(node)) {
      return node.types.filter(part => !ts.isUnionTypeNode(node) ||
        checker.isTypeAssignableTo(branch, checker.getTypeAtLocation(part)))
        .flatMap(part => nativeTypes(part, branch, new Set(seen)))
    }
    if (!ts.isTypeReferenceNode(node)) return []
    const reference = node.typeName.getText()
    const base = node.typeArguments?.[0]
    if (reference === 'Pick' || reference === 'Omit') {
      const keys = new Set(allowed(checker.getTypeAtLocation(node.typeArguments[1])) ?? [])
      return nativeTypes(base, branch, new Set(seen)).map(entry => ({
        ...entry,
        accepted: entry.accepted.filter(name => keys.has(name) === (reference === 'Pick')),
      }))
    }
    if (intrinsic.test(reference) && base && ts.isLiteralTypeNode(base) && ts.isStringLiteral(base.literal)) {
      const declared = checker.getTypeAtLocation(node)
      const accepted = declared.getProperties().map(prop => prop.getName())
      const all = reference === 'ComponentPropsWithoutRef' ? [...accepted, 'ref'] : accepted
      return [{ element: base.literal.text, type: node.getText(), accepted, all }]
    }
    const symbol = checker.getSymbolAtLocation(node.typeName)
    const target = symbol?.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
    return (target?.declarations ?? []).filter(ts.isTypeAliasDeclaration)
      .flatMap(declaration => nativeTypes(declaration.type, branch, seen))
  }

  function nested(symbol, location, seen = new Set()) {
    if (!(symbol.declarations ?? []).some(node => node.getSourceFile().fileName.startsWith(join(root, 'src')))) return
    const type = checker.getTypeOfSymbolAtLocation(symbol, location)
    const members = present(type)
    // Only expand local object alternatives. React nodes, arrays and function types keep their written types.
    const objects = members.filter(member => member.flags & ts.TypeFlags.Object &&
      !member.getCallSignatures().length && !checker.isArrayType(member) && !checker.isTupleType(member) &&
      member.getProperties().length && member.getProperties().every(prop => prop.declarations?.some(
        node => node.getSourceFile().fileName.startsWith(join(root, 'src')))))
    if (!objects.length || seen.has(type)) return
    const next = new Set([...seen, type])
    return objects.map(object => {
      const { properties, ...rules } = describeBranch(object, location)
      return {
        ...rules,
        props: properties.map(({ expression: _expression, ...prop }) => ({
          ...prop,
          forms: nested(object.getProperty(prop.name), location, next),
        })),
      }
    })
  }

  for (const [index, source] of sources.entries()) {
    const name = basename(source, '.tsx')
    const spec = `docs/components/${specs[index]}`
    const contents = readFileSync(join(root, spec), 'utf8')
    const file = program.getSourceFile(join(root, source))
    const exported = file && checker.getSymbolAtLocation(file) &&
      checker.getExportsOfModule(checker.getSymbolAtLocation(file)).find(symbol => symbol.name === name)
    const component = exported?.valueDeclaration
    const parameter = component?.parameters?.[0]
    if (!parameter?.type) throw new Error(`${source}: expected an exported component with a typed props parameter`)
    const type = checker.getTypeAtLocation(parameter.type)
    if (type.flags & ts.TypeFlags.Any) throw new Error(`${source}: could not resolve the props type`)
    const alias = type.aliasSymbol?.declarations?.[0]
    const annotatedDefaults = tags(component, 'default').map(tag => {
      const match = /^([\w-]+)(?:\[([\w-]+)\])?\s+([\s\S]+)$/.exec(comment(tag))
      if (!match) throw new Error(`${source}: expected @default PROP[FORM] EXPRESSION or @default PROP EXPRESSION`)
      const [, key, as, expression] = match
      return { key, as, expression }
    })
    const groups = tags(alias, 'apiForm').map(tag => {
      const [id, ...tests] = comment(tag).split(/\s+/)
      return { id, tests }
    })
    const branches = parts(type).map((branch, index) => {
      const as = branch.getProperty('as')
      const asValues = as && allowed(checker.getTypeOfSymbolAtLocation(as, parameter))
      const defaults = new Map(annotatedDefaults.filter(entry => !entry.as || asValues?.includes(entry.as))
        .map(({ key, expression }) => [key, expression]))
      const rules = describeBranch(branch, parameter, defaults)
      const group = groups.find(({ tests }) => tests.every(test => {
        const negated = test.startsWith('!')
        const [key, value] = (negated ? test.slice(1) : test).split('=')
        const values = rules.properties.find(prop => prop.name === key)?.allowedValues
        const matches = value ? values?.length === 1 && String(values[0]) === value : rules.required.includes(key)
        return negated ? !matches : matches
      }))
      if (groups.length && !group) throw new Error(`${source}: @apiForm does not cover branch ${index + 1}`)
      return { branch, ...rules, id: `variant-${index + 1}`, form: group?.id ?? `form-${index + 1}` }
    })

    if (ts.isObjectBindingPattern(parameter.name)) {
      for (const binding of parameter.name.elements) {
        if (!binding.initializer) continue
        const key = (binding.propertyName ?? binding.name).getText().replace(/^['"]|['"]$/g, '')
        const definitions = branches.flatMap(branch => branch.properties.filter(prop => prop.name === key))
        if (!definitions.length || definitions.some(prop => prop.expression !== binding.initializer.getText())) {
          throw new Error(`${source}: update @default for ${key} to match its initializer`)
        }
      }
    }

    const props = sorted(branches.flatMap(branch => branch.properties.map(prop => prop.name))).map(key => {
      const entries = branches.flatMap(branch => {
        const prop = branch.properties.find(prop => prop.name === key)
        return prop ? [{ prop, branch }] : []
      })
      const definitions = entries.map(({ prop }) => prop)
      const values = definitions.map(prop => prop.allowedValues)
      const defaultValues = sorted(definitions.flatMap(prop => prop.expression === null ? [] : [prop.expression]))
      const nestedForms = new Map(entries.flatMap(({ branch }) =>
        (nested(branch.branch.getProperty(key), parameter) ?? []).map(form => [JSON.stringify(form), form])))
      const sameOnEveryBranch = entries.length === branches.length && definitions.every(prop =>
        JSON.stringify(prop) === JSON.stringify(definitions[0]))
      return {
        name: key,
        type: aggregateType(definitions),
        required: definitions.length === branches.length && definitions.every(prop => prop.required),
        allowedValues: values.every(Boolean) ? sortedLiterals(values.flat()) : null,
        ...defaultValue(defaultValues.length === 1 ? defaultValues[0] : null),
        description: definitions.find(prop => prop.description)?.description ?? null,
        callbacks: sorted(definitions.flatMap(prop => prop.callbacks)),
        slot: definitions.some(prop => prop.slot),
        variants: branches.length > 1 && !sameOnEveryBranch ? Object.fromEntries(entries.map(({ prop, branch }) => [
          branch.id, {
            required: prop.required, type: prop.type, allowedValues: prop.allowedValues, ...defaultValue(prop.expression),
          },
        ])) : undefined,
        forms: nestedForms.size ? [...nestedForms.values()] : undefined,
      }
    })
    const formIds = [...new Set(branches.map(branch => branch.form))]
    if (groups.some(group => !formIds.includes(group.id))) throw new Error(`${source}: unused @apiForm`)
    const forms = branches.length > 1 ? formIds.map(id => {
      const variants = branches.filter(branch => branch.form === id)
      const first = variants[0]
      return {
        id,
        required: first.required.filter(key => variants.every(variant => variant.required.includes(key))),
        forbidden: first.forbidden.filter(key => variants.every(variant => variant.forbidden.includes(key))),
        discriminants: Object.fromEntries(Object.keys(first.discriminants)
          .filter(key => variants.every(variant => variant.discriminants[key]))
          .map(key => [key, {
            values: [...new Set(variants.flatMap(variant => variant.discriminants[key].values))],
            required: variants.every(variant => variant.discriminants[key].required),
          }])),
        variants: variants.map(({ id, required, forbidden, discriminants }) => ({ id, required, forbidden, discriminants })),
      }
    }) : []
    const native = new Map()
    const handledNames = tags(component, 'nativeHandled').flatMap(tag => comment(tag).split(/\s+/))
    const forwardedNames = tags(component, 'nativeForwarded').flatMap(tag => comment(tag).split(/\s+/))
    for (const branch of branches) {
      for (const { element, type, accepted, all } of nativeTypes(parameter.type, branch.branch)) {
        const activeNames = new Set(branch.properties.map(prop => prop.name))
        const forwarded = sorted([...accepted, ...forwardedNames].filter(key =>
          activeNames.has(key) && !handledNames.includes(key)))
        const handled = sorted(accepted.filter(key => activeNames.has(key) && handledNames.includes(key)))
        const omitted = sorted(all.filter(key => !forwarded.includes(key) && !handled.includes(key)))
        const entry = { element, type, forwarded, handled, omitted }
        const key = JSON.stringify(entry)
        if (!native.has(key)) native.set(key, { ...entry, variants: [] })
        if (branches.length > 1) native.get(key).variants.push(branch.id)
      }
    }

    const record = { name, source, spec, forms, props, native: [...native.values()], cssHooks: styling(dirname(file.fileName), contents) }
    const filename = `${name}.json`
    files.set(filename, json(record))
    const names = new Set()
    function addKnownNames(properties) {
      for (const prop of properties) {
        names.add(prop.name)
        for (const signature of prop.callbacks) {
          for (const [, parameter] of signature.matchAll(/[(,]\s*([\w$]+)\??:/g)) names.add(parameter)
        }
        for (const form of prop.forms ?? []) addKnownNames(form.props)
      }
    }
    addKnownNames(props)
    for (const prop of documentedProps(contents, name)) {
      if (prop !== 'key' && !prop.startsWith('data-') && !names.has(prop)) warnings.push(`${spec}: API lists ${prop}, which is absent from ${name}'s generated props`)
    }
  }
  files.set('index.json', json({ components: sources.map(source => {
    const name = basename(source, '.tsx')
    return { name, path: `docs/api/${name}.json` }
  }) }))
  return { files, warnings }
}

function documentedProps(contents, component) {
  const api = contents.split(/^## Public API and composition\s*$/m)[1]?.split(/^## /m)[0] ?? ''
  const names = []
  // Inspect attributes of the named component in API examples, including multiline JSX.
  // Markdown prose is not JSX. Parse each fenced example independently.
  for (const [, code] of api.matchAll(/^```(?:tsx|jsx)\s*\n([\s\S]*?)^```/gm)) {
    const example = ts.createSourceFile('example.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    function visit(node) {
      if ((ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) && node.tagName.getText() === component) {
        for (const attribute of node.attributes.properties.filter(ts.isJsxAttribute)) {
          names.push(attribute.name.getText())
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(example)
  }
  const prose = api.replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*$/gm, '')
  names.push(...[...prose.matchAll(/`([\w-]+)`\s+(?:prop|property)\b/g)].map(match => match[1]))
  // Plain words in backticks may be literal values. Require an assignment or a prop-shaped name.
  for (const [, name, assignment] of prose.matchAll(/\b(?:[Pp]ass|[Ss]et|[Uu]se|[Pp]rovide|[Ss]upply) `([a-z][\w-]*)(=|`)/g)) {
    if (assignment === '=' || /[A-Z-]/.test(name)) names.push(name)
  }
  let propTable = false
  for (const line of prose.split('\n')) {
    if (!line.startsWith('|')) {
      propTable = false
      continue
    }
    const first = line.split('|')[1].trim()
    if (/^props?$/i.test(first)) propTable = true
    if (propTable) names.push(...[...first.matchAll(/`([\w-]+)`/g)].map(match => match[1]))
  }
  return sorted(names)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { files, warnings } = generateApi()
  mkdirSync(output, { recursive: true })
  for (const [file, contents] of files) {
    const path = join(output, file)
    if (!existsSync(path) || readFileSync(path, 'utf8') !== contents) writeFileSync(path, contents)
  }
  for (const warning of warnings) console.warn(`Warning: ${warning}`)
  console.log(`Generated ${files.size - 1} component APIs in ${relative(root, output)}.`)
}
