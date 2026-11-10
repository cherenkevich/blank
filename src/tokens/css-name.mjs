export function cssName({ name }) {
  return '--blank-' + name.replace(/ · Rare$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
}
