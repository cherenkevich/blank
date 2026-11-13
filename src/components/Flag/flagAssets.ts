import aliases from './aliases.json'

const assetPrefix = '/node_modules/circle-flags/flags/'
const assets = import.meta.glob<string>('/node_modules/circle-flags/flags/**/*.svg', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})

const flagUrls = new Map(
  Object.entries(assets).map(([path, url]) => [path.slice(assetPrefix.length, -4), url]),
)

for (const [code, target] of Object.entries(aliases)) {
  const url = flagUrls.get(target)
  if (url) flagUrls.set(code, url)
}

export const flagCodes = [...flagUrls.keys()].sort()

export function getFlagUrl(code: string) {
  return flagUrls.get(code.trim().toLowerCase()) ?? flagUrls.get('xx')
}
