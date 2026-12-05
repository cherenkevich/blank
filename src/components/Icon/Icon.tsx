import { useEffect, useId, useMemo, useState } from 'react'
import type { ComponentPropsWithoutRef, CSSProperties, MouseEventHandler } from 'react'
import type catalog from './catalog.json'
import { getIconUrl, getInlineStrokeArtwork, loadStrokeArtwork, renderStrokeArtwork } from './iconAssets'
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

/** @nativeForwarded onClick aria-label */
export function Icon({ name, variant, strokeWidth, ...action }: IconProps) {
  const url = getIconUrl({ name, variant })
  const id = useId()
  const inline = variant === 'stroke' ? getInlineStrokeArtwork(url) : undefined
  const [source, setSource] = useState<{ url: string; shapes: Awaited<ReturnType<typeof loadStrokeArtwork>> }>()

  useEffect(() => {
    if (variant === 'fill' || inline) return
    let active = true
    void loadStrokeArtwork(url).then(shapes => {
      if (active) setSource({ url, shapes })
    })
    return () => { active = false }
  }, [url, variant, inline])

  const shapes = variant === 'stroke' ? inline ?? (source?.url === url ? source.shapes : undefined) : undefined
  const drawing = useMemo(() => shapes && renderStrokeArtwork(shapes, id), [shapes, id])
  const strokeStyle = strokeWidth === undefined ? undefined : { '--icon-stroke-width': strokeWidth } as CSSProperties
  const artwork = drawing ? (
    <span className="blank-icon blank-icon--inline" aria-hidden="true" style={strokeStyle}>
      <svg viewBox="0 0 24 24" fill="none" focusable="false">{drawing}</svg>
    </span>
  ) : (
    <span className="blank-icon" aria-hidden="true" style={{ maskImage: `url("${url}")` }} />
  )
  const { className, tone, ...buttonProps } = action
  return buttonProps.onClick
    ? <button {...buttonProps} type="button" data-tone={tone} className={className ? `blank-icon-action ${className}` : 'blank-icon-action'}>{artwork}</button>
    : artwork
}
