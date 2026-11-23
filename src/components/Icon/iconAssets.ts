import { createElement } from 'react'
import type { ReactElement } from 'react'
import type { IconProps } from './Icon'
import chevronGrabberVertical from '../../../public/icons/stroke/chevron-grabber-vertical.svg?raw'

const grabberUrl = `data:image/svg+xml,${encodeURIComponent(chevronGrabberVertical)}`

export function getIconUrl({ name, variant }: IconProps) {
  if (variant === 'stroke' && name === 'chevron-grabber-vertical') return grabberUrl
  return `${import.meta.env.BASE_URL}icons/${variant}/${name}.svg`
}

type IconShape = {
  tag: string
  attributes: Record<string, string>
  children: IconShape[]
}

const shapeTags = new Set(['path', 'circle', 'g', 'defs', 'clipPath', 'rect', 'ellipse'])
const shapeAttributes = new Set(['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'transform', 'opacity'])
const presentationAttributes = new Map([
  ['fill-rule', 'fillRule'],
  ['fill-opacity', 'fillOpacity'],
  ['clip-rule', 'clipRule'],
  ['stroke-linecap', 'strokeLinecap'],
  ['stroke-linejoin', 'strokeLinejoin'],
  ['stroke-miterlimit', 'strokeMiterlimit'],
  ['stroke-opacity', 'strokeOpacity'],
  ['stroke-dasharray', 'strokeDasharray'],
])

function readShape(node: Element): IconShape | undefined {
  if (!shapeTags.has(node.localName)) return
  const attributes: Record<string, string> = {}

  for (const { name, value } of node.attributes) {
    const property = presentationAttributes.get(name)
    if (property) {
      attributes[property] = value
    } else if (shapeAttributes.has(name) || (name === 'id' && /^[\w-]+$/.test(value))) {
      attributes[name] = value
    } else if (name === 'fill' || name === 'stroke') {
      // The previous mask rendered every painted part in the host's color.
      attributes[name] = value === 'none' ? 'none' : 'currentColor'
    } else if (name === 'clip-path') {
      const reference = /^url\(#([\w-]+)\)$/.exec(value)
      if (reference) attributes.clipPath = reference[1]
    }
  }

  return { tag: node.localName, attributes, children: readShapes(node) }
}

function readShapes(node: Element): IconShape[] {
  return Array.from(node.children).flatMap(child => {
    const shape = readShape(child)
    return shape ? [shape] : []
  })
}

function parseArtwork(svg: string) {
  const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement
  if (root.localName !== 'svg' || root.getAttribute('viewBox') !== '0 0 24 24') return
  const shapes = readShapes(root)
  return shapes.length ? shapes : undefined
}

let grabberArtwork: IconShape[] | undefined
export function getInlineStrokeArtwork(url: string) {
  if (url === grabberUrl && typeof DOMParser !== 'undefined') {
    return grabberArtwork ??= parseArtwork(chevronGrabberVertical)
  }
}

const sources = new Map<string, Promise<IconShape[] | undefined>>()

export function loadStrokeArtwork(url: string) {
  const cached = sources.get(url)
  if (cached) return cached

  const pending = fetch(url).then(async response => {
    if (!response.ok) throw new Error(`Could not load icon: ${response.status}`)
    return parseArtwork(await response.text())
  }).catch(() => {
    sources.delete(url)
    return undefined
  })
  sources.set(url, pending)
  return pending
}

export function renderStrokeArtwork(shapes: IconShape[], prefix: string): ReactElement[] {
  return shapes.map(({ tag, attributes, children }, key) => {
    const props: Record<string, string | number> = { ...attributes, key }
    if (attributes.id) props.id = `${prefix}-${attributes.id}`
    if (attributes.clipPath) props.clipPath = `url(#${prefix}-${attributes.clipPath})`
    return createElement(tag, props, renderStrokeArtwork(children, prefix))
  })
}
