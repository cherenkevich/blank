import { Icon } from '../../components/Icon/Icon'
import { website } from './catalog/websites'

export function foundryLink(foundry: { id: string; name: string }) {
  const href = website(foundry.id)
  if (!href) return null
  const domain = new URL(href).hostname.replace(/^www\./, '')
  return <a className="fp-website" href={href} target="_blank" rel="noopener noreferrer"
    aria-label={`${foundry.name} on ${domain} (opens in a new tab)`} title={domain}>
    <Icon name="arrow-up-right" variant="stroke" />
  </a>
}
