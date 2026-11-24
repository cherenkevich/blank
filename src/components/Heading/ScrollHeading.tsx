import { useEffect, useRef, useState } from 'react'
import { Heading } from './Heading'
import type { HeadingProps } from './Heading'
import './ScrollHeading.css'

type ScrollHeadingProps = {
  expanded: Extract<HeadingProps, { compact?: false }>
  compact: Omit<Extract<HeadingProps, { compact: true }>, 'compact' | 'title' | 'as'>
  threshold?: number
}

export function ScrollHeading({ expanded, compact, threshold = 50 }: ScrollHeadingProps) {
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
        <Heading {...expanded} />
      </div>
      <div ref={compactRef} className="blank-scroll-heading" data-visible={visible} inert={!visible}>
        <Heading {...compact} as={expanded.as} compact title={expanded.title} />
      </div>
    </>
  )
}
