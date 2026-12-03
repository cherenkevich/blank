const assetPrefix = '/public/flags/'
const assets = Object.keys(
  import.meta.glob('/public/flags/**/*.svg'),
)

export const flagCodes = assets.map(path => path.slice(assetPrefix.length, -4)).sort()
const knownCodes = new Set(flagCodes)

export function getFlagUrl(code: string) {
  const normalized = code.trim().toLowerCase()
  return `${import.meta.env.BASE_URL}flags/${knownCodes.has(normalized) ? normalized : 'xx'}.svg`
}
