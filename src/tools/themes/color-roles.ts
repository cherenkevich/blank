import architecture from './color-roles.json' with { type: 'json' }

export type ThemeColor = { primitive: string; opacity: number | null }
export type ThemeColors = Record<string, Record<string, ThemeColor>>
export type SharedThemes = { revision: string | null; colors: ThemeColors }

const roles: Record<string, Record<string, ThemeColor>> = architecture.roles
export const themes = {
  modes: architecture.modes,
  defaultModeId: architecture.defaultModeId,
  variables: Object.keys(roles).map(name => ({ name })),
}
const empty: SharedThemes = { revision: null, colors: {} }

export function defaultThemeColor(token: string, mode: string): ThemeColor {
  return roles[token][mode]
}

export function colorCssName(name: string) {
  return `--blank-${name.replaceAll('/', '-')}`
}

export function themeColorCss(color: ThemeColor, fallback?: ThemeColor): string {
  const opaque = color.opacity === null || color.opacity === 100
  const fallbackValue = fallback && themeColorCss(opaque ? fallback : { ...fallback, opacity: null })
  const name = colorCssName(color.primitive)
  const base = fallbackValue ? `var(${name}, ${fallbackValue})` : `var(${name})`
  return opaque ? base : `color-mix(in srgb, ${base} ${color.opacity}%, transparent)`
}

export function themePreviewStyles(modeId: string, colors: ThemeColors) {
  return Object.fromEntries(themes.variables.map(({ name }) => {
    const baseline = defaultThemeColor(name, modeId)
    const color = colors[modeId]?.[name]
    return [colorCssName(name), color ? themeColorCss(color, baseline) : themeColorCss(baseline)]
  }))
}

export function publishedThemeCss(colors: ThemeColors) {
  return themes.modes.map(({ name, modeId }) => {
    const theme = `[data-theme="${name.toLowerCase()}"]`
    const selector = modeId === themes.defaultModeId ? `:root:not([data-theme]), ${theme}` : theme
    const rules = Object.entries(colors[modeId] ?? {}).map(([role, color]) =>
      `  ${colorCssName(role)}: ${themeColorCss(color, defaultThemeColor(role, modeId))};`,
    )
    return `${selector} {\n${rules.join('\n')}\n}`
  }).join('\n')
}

export function parseThemes(value: unknown, strict = false): SharedThemes {
  if (value === null) return empty
  if (!value || typeof value !== 'object' || !('revision' in value) || typeof value.revision !== 'string'
    || !('colors' in value) || !value.colors || typeof value.colors !== 'object' || Array.isArray(value.colors)) {
    throw new Error('Invalid saved themes.')
  }
  const colors: ThemeColors = {}
  for (const [modeId, mode] of Object.entries(value.colors)) {
    if (!themes.modes.some(mode => mode.modeId === modeId) || !mode || typeof mode !== 'object' || Array.isArray(mode)) {
      if (strict) throw new Error('Invalid theme mode.')
      continue
    }
    const entries = { ...mode } as Record<string, ThemeColor>
    if (!strict) {
      const savedVersion = 'roleVersion' in value && typeof value.roleVersion === 'number' ? value.roleVersion : 0
      for (const [version, renames] of Object.entries(architecture.roleMigrations)) {
        if (Number(version) <= savedVersion) continue
        const saved = { ...entries }
        for (const name of Object.keys(renames)) delete entries[name]
        for (const [previous, current] of Object.entries(renames)) {
          if (Object.hasOwn(saved, previous)) entries[current] = saved[previous]
        }
      }
      for (const [legacy, restoredRoles] of Object.entries(architecture.legacyRoles)) {
        if (Object.hasOwn(entries, legacy)) {
          for (const role of restoredRoles) entries[role] ??= entries[legacy]
          delete entries[legacy]
        }
      }
    }
    for (const [name, color] of Object.entries(entries)) {
      if (Object.prototype.hasOwnProperty.call(roles, name) && color && typeof color.primitive === 'string'
        && /^color\/(?:base\/(?:black|white)|[a-z0-9]+(?:-[a-z0-9]+)*\/(?:50|[1-9]00|950))$/.test(color.primitive)
        && (color.opacity === null || (Number.isInteger(color.opacity) && color.opacity >= 0 && color.opacity <= 100))) {
        (colors[modeId] ??= {})[name] = { primitive: color.primitive, opacity: color.opacity }
      } else if (strict) {
        throw new Error('Invalid theme color.')
      }
    }
  }
  return { revision: value.revision, colors }
}
