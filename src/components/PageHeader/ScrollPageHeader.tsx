import { useEffect, useRef, useState } from 'react'
import { PageHeader } from './PageHeader'
import type { PageHeaderProps } from './PageHeader'
import '../../tokens/shadows.css'
import './ScrollPageHeader.css'

type ScrollPageHeaderProps = {
  expanded: Extract<PageHeaderProps, { compact?: false }>
  compact: Omit<Extract<PageHeaderProps, { compact: true }>, 'compact' | 'title' | 'as'>
  threshold?: number
}

export function ScrollPageHeader({ expanded, compact, threshold = 50 }: ScrollPageHeaderProps) {
  const expandedRef = useRef<HTMLDivElement>(null)
  const compactRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const expandedHeader = expandedRef.current
    const compactHeader = compactRef.current
    if (!expandedHeader || !compactHeader) return

    let previous: boolean | undefined
    const update = () => {
      const next = expandedHeader.getBoundingClientRect().top <= -threshold
      if (next === previous) return
      previous = next

      if (!next && compactHeader.contains(document.activeElement)) {
        expandedHeader.focus({ preventScroll: true })
      }
      setVisible(next)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [threshold])

  return (
    <>
      <div ref={expandedRef} tabIndex={-1}>
        <PageHeader {...expanded} />
      </div>
      <div ref={compactRef} className="blank-scroll-page-header" data-visible={visible} inert={!visible}>
        <PageHeader {...compact} as={expanded.as} compact title={expanded.title} />
      </div>
    </>
  )
}
