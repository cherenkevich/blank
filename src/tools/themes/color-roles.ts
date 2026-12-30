import css from '../../tokens/themes.css?raw'
import { colorCssName, modes, readThemes, themeColorCss, type ThemeColors } from '../token-css'

export { themeColorCss, type ThemeColors, type ThemeColor } from '../token-css'

const bundled = readThemes(css)
export const themes = {
  modes,
  defaultModeId: modes[0].modeId,
  variables: Object.keys(bundled[modes[0].modeId]).map(name => ({ name })),
}

export function defaultThemeColor(token: string, mode: string) {
  return bundled[mode][token]
}

export function themePreviewStyles(modeId: string, colors: ThemeColors) {
  return Object.fromEntries(themes.variables.map(({ name }) => [
    colorCssName(name), themeColorCss(colors[modeId]?.[name] ?? bundled[modeId][name]),
  ]))
}

export function parseThemes(value: { revision: string; css: string } | null) {
  if (!value) return { revision: null, colors: bundled }
  if (typeof value.revision !== 'string' || typeof value.css !== 'string') throw new Error('Invalid saved themes.')
  const saved = readThemes(value.css)
  const colors: ThemeColors = {}
  for (const { modeId } of modes) {
    const mode = saved[modeId]
    const island = mode['color/layer/island'] ?? mode['color/layer/island-page'] ?? mode['color/layer/island-floating']
    colors[modeId] = Object.fromEntries(Object.entries(bundled[modeId]).map(([role, fallback]) => [
      role, (role === 'color/layer/island' ? island : mode[role]) ?? fallback,
    ]))
  }
  return { revision: value.revision, colors }
}
