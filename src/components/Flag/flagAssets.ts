const assetPrefix = '/node_modules/@kapowaz/square-flags/flags-original/'
const assets = import.meta.glob<string>('/node_modules/@kapowaz/square-flags/flags-original/**/*.svg', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})

const flagUrls = new Map(
  Object.entries(assets).map(([path, url]) => [path.slice(assetPrefix.length, -4), url]),
)

export const flagCodes = [...flagUrls.keys()].sort()

export function getFlagUrl(code: string) {
  return flagUrls.get(code.trim().toLowerCase()) ?? flagUrls.get('xx')
}
