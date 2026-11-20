import { useEffect, useMemo, useState } from 'react'
import type { ComponentPropsWithoutRef, MouseEventHandler } from 'react'
import type catalog from './catalog.json'
import { defaultIconStrokeWidth, getIconUrl, loadStrokeSource } from './iconAssets'
import './Icon.css'
import '../shared/touch-target.css'

export type IconName = keyof typeof catalog
export type IconVariant = 'fill' | 'stroke'

type IconAction = Pick<ComponentPropsWithoutRef<'button'>, 'aria-expanded' | 'aria-controls' | 'disabled' | 'onPointerDown'> & {
  onClick: MouseEventHandler<HTMLButtonElement>
  'aria-label': string
  className?: string
  tone?: 'danger'
}

export type IconProps = {
  name: IconName
  variant: IconVariant
  strokeWidth?: number
} & (IconAction | { onClick?: never; className?: never; tone?: never })

export function Icon({ name, variant, strokeWidth = defaultIconStrokeWidth, ...action }: IconProps) {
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

  const artwork = <span className="blank-icon" aria-hidden="true" style={{ maskImage: `url("${maskUrl}")` }} />
  const { className, tone, ...buttonProps } = action
  return buttonProps.onClick
    ? <button {...buttonProps} type="button" data-tone={tone} className={className ? `blank-icon-action ${className}` : 'blank-icon-action'}>{artwork}</button>
    : artwork
}
