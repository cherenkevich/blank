import type { IconProps } from './Icon'
import chevronGrabberVertical from '../../../public/icons/stroke/chevron-grabber-vertical.svg?raw'

export const defaultIconStrokeWidth = 1.75

export function getIconUrl({ name, variant }: IconProps) {
  if (variant === 'stroke' && name === 'chevron-grabber-vertical') {
    return `data:image/svg+xml,${encodeURIComponent(chevronGrabberVertical)}`
  }
  return `${import.meta.env.BASE_URL}icons/${variant}/${name}.svg`
}

const sources = new Map<string, Promise<string | undefined>>()

export function loadStrokeSource(url: string) {
  const cached = sources.get(url)
  if (cached) return cached

  const pending = fetch(url).then(async response => {
    if (!response.ok) throw new Error(`Could not load icon: ${response.status}`)
    const svg = await response.text()
    return /\sstroke="(?!none")[^"]+"/.test(svg) ? svg : undefined
  }).catch(() => {
    sources.delete(url)
    return undefined
  })
  sources.set(url, pending)
  return pending
}
