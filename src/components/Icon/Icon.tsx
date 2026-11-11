import { useEffect, useMemo, useState } from 'react'
import type catalog from './catalog.json'
import { defaultIconStrokeWidth, getIconUrl, loadStrokeSource } from './iconAssets'
import './Icon.css'

export type IconName = keyof typeof catalog
export type IconVariant = 'fill' | 'stroke'

export type IconProps = {
  name: IconName
  variant: IconVariant
  strokeWidth?: number
}

export function Icon({ name, variant, strokeWidth = defaultIconStrokeWidth }: IconProps) {
  const url = getIconUrl({ name, variant })
  const [source, setSource] = useState<{ url: string; svg: string }>()

  useEffect(() => {
    if (variant === 'fill') return
    let active = true
    void loadStrokeSource(url).then(svg => {
      if (active) setSource(svg ? { url, svg } : undefined)
    })
    return () => { active = false }
  }, [url, variant])

  const maskUrl = useMemo(() => {
    if (source?.url !== url) return url
    const svg = source.svg.replace(/<svg\b[^>]*>/, opening =>
      `${opening}<style>[stroke]:not([stroke="none"]){stroke-width:${strokeWidth}}</style>`,
    )
    return `data:image/svg+xml,${encodeURIComponent(svg)}`
  }, [source, strokeWidth, url])

  return <span className="blank-icon" aria-hidden="true" style={{ maskImage: `url("${maskUrl}")` }} />
}
