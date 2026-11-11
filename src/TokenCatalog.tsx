import { useState } from 'react'
import snapshot from './tokens/figma.variables.json'
import { cssName } from './tokens/css-name.mjs'

type Alias = { type: 'VARIABLE_ALIAS'; id: string }
type Color = { r: number; g: number; b: number; a?: number }
type ColorWithOpacity = { color: Color | Alias; opacity: number | Alias }
type TokenValue = string | number | Alias | Color | ColorWithOpacity

const collections = snapshot.collections
const allTokens = collections.flatMap<{ id: string; name: string }>(collection => collection.variables)
const names = new Map(allTokens.map(token => [token.id, token.name]))

function describe(value: TokenValue, scopes: string[] = []): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number') {
    const unit = scopes.includes('OPACITY') ? '%' : scopes.includes('FONT_WEIGHT') ? '' : 'px'
    return Number(value.toFixed(6)) + unit
  }
  if ('id' in value) return `→ ${names.get(value.id) ?? value.id}`
  if ('color' in value) {
    return `${describe(value.color)} · opacity ${describe(value.opacity, ['OPACITY'])}`
  }
  const hex = [value.r, value.g, value.b].map(channel => Math.round(channel * 255).toString(16).padStart(2, '0')).join('')
  return value.a === undefined || value.a === 1 ? `#${hex}` : `#${hex} · ${value.a * 100}%`
}

function groupBy<T>(items: T[], key: (item: T) => string) {
  const groups: Record<string, T[]> = {}
  for (const item of items) {
    (groups[key(item)] ??= []).push(item)
  }
  return groups
}

export default function TokenCatalog({ theme }: { theme: 'light' | 'dark' }) {
  const [query, setQuery] = useState('')
  const search = query.trim().toLowerCase()
  const tokens = collections.flatMap(collection => {
    const modeId = collection.modes.find(mode => mode.name.toLowerCase() === theme)?.modeId
      ?? collection.defaultModeId
    return collection.variables.map(token => ({
      id: token.id,
      name: token.name,
      type: token.type,
      scopes: token.scopes,
      collection: collection.name,
      property: cssName(token),
      value: (token.valuesByMode as Record<string, TokenValue>)[modeId],
    }))
  })
  const matches = (token: typeof tokens[number]) =>
    `${token.collection} ${token.name} ${token.property}`.toLowerCase().includes(search)
  const visible = tokens.filter(matches)
  const colors = groupBy(visible.filter(token => token.type === 'COLOR'), token =>
    `${token.collection} / ${token.name.split('/').slice(1, -1).join('/')}`,
  )
  const isTypography = (token: typeof tokens[number]) => /^(typography|font)\//.test(token.name)
  const typography = groupBy(visible.filter(isTypography), token => token.name.slice(0, token.name.lastIndexOf('/')))
  const scales = groupBy(visible.filter(token => token.type !== 'COLOR' && !isTypography(token)),
    token => token.name.split('/')[0])
  const properties = new Set(tokens.map(token => token.property))

  function details(token: typeof tokens[number]) {
    return <><code>{token.property}</code><span>{describe(token.value, token.scopes)}</span></>
  }

  return (
    <section className="token-catalog">
      <h2>All tokens</h2>
      <label className="token-catalog__search">
        Search tokens
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try color, radius, or typography" />
      </label>
      <p role="status">{visible.length} of {allTokens.length} tokens</p>

      {Object.keys(colors).length > 0 && (
        <section>
          <h2>Colors</h2>
          {Object.entries(colors).map(([group, entries]) => (
            <div key={group}>
              <h3>{group}</h3>
              <ul className="token-demo__swatches" aria-label={group}>
                {entries?.map(token => (
                  <li key={token.id}>
                    <div className="token-catalog__checker">
                      <div className="token-demo__swatch" style={{ backgroundColor: `var(${token.property})` }} />
                    </div>
                    <div className="token-catalog__swatch-label">
                      <strong>{token.name.split('/').at(-1)}</strong>
                      {details(token)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {Object.keys(typography).length > 0 && (
        <section>
          <h2>Typography</h2>
          {Object.entries(typography).map(([group, entries]) => {
            const prefix = cssName({ name: group })
            const property = (suffix: string) => `var(${prefix}-${suffix})`
            const isRole = group.startsWith('typography/')
            const body = group.startsWith('typography/body/')
            const variants = [
              { name: 'Regular', weight: 'font-weight', line: 'line-height', tracking: 'letter-spacing', numeric: false },
            ]
            if (properties.has(`${prefix}-font-weight-emphasis`)) {
              variants.push({ ...variants[0], name: 'Emphasis', weight: 'font-weight-emphasis' })
            }
            if (body) {
              variants.push(
                { ...variants[0], name: 'Compact', line: 'line-height-compact' },
                { ...variants[0], name: 'Tabular', tracking: 'letter-spacing-tabular', numeric: true },
              )
            }

            return (
              <div key={group} className="token-catalog__specimen">
                <h3>{group.replace(/^typography\//, '').replaceAll('/', ' · ')}</h3>
                {isRole ? variants.map(variant => (
                  <div key={variant.name} className="token-catalog__sample">
                    <small>{variant.name}</small>
                    <p style={{
                      fontFamily: `${property('font-family')}, system-ui, sans-serif`,
                      fontSize: property('font-size'),
                      fontWeight: property(variant.weight),
                      lineHeight: property(variant.line),
                      letterSpacing: property(variant.tracking),
                      textTransform: group === 'typography/accent' ? 'uppercase' : undefined,
                      fontVariantNumeric: variant.numeric ? 'tabular-nums' : undefined,
                    }}>{variant.numeric ? 'Invoice 0123456789 · 1,280.50' : 'The quick brown fox jumps over the lazy dog.'}</p>
                  </div>
                )) : entries?.map(token => (
                  <p key={token.id} style={{ fontFamily: `var(${token.property}), system-ui, sans-serif` }}>
                    {token.name.split('/').at(-1)} · The quick brown fox
                  </p>
                ))}
                <details>
                  <summary>Token values</summary>
                  <ul>{entries?.map(token => <li className="token-catalog__row" key={token.id}>{details(token)}</li>)}</ul>
                </details>
              </div>
            )
          })}
        </section>
      )}

      {Object.entries(scales).map(([group, entries]) => (
        <section key={group}>
          <h2 className="token-catalog__scale-title">{group}</h2>
          <ul className="token-demo__swatches">
            {entries?.map(token => (
              <li className="token-catalog__swatch-label" key={token.id}>
                <strong>{token.name}</strong>
                {details(token)}
                <div className={`token-catalog__measure token-catalog__measure--${group}`} aria-hidden="true" style={{
                  width: group === 'spacing' ? `var(${token.property})` : undefined,
                  borderRadius: group === 'radius' ? `var(${token.property})` : undefined,
                  height: group === 'stroke' ? `var(${token.property})` : undefined,
                  opacity: group === 'opacity' ? `var(${token.property})` : undefined,
                }} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
