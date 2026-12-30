import { useLayoutEffect, useRef } from 'react'

export function useChipScroll(filtered: boolean) {
  const filterBar = useRef<HTMLDivElement>(null)
  const carousel = useRef({ left: 0, resetWidth: 0 })
  useLayoutEffect(() => {
    const bar = filterBar.current
    if (!bar) return
    const reset = filtered && bar.querySelector<HTMLButtonElement>('.fp-reset')
    const resetWidth = reset ? reset.offsetWidth + parseFloat(getComputedStyle(bar).columnGap) : 0
    // Use the pre-render offset because removing the reset chip can clamp scrollLeft.
    const { left, resetWidth: previousWidth } = carousel.current
    if (left > 0) bar.scrollLeft = left + resetWidth - previousWidth
    const shift = resetWidth - previousWidth - (bar.scrollLeft - left)
    carousel.current = { left: bar.scrollLeft, resetWidth }
    if (Math.abs(shift) < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animations = Array.from(bar.querySelectorAll('button[aria-pressed]'), chip =>
      chip.animate([{ transform: `translateX(${-shift}px)` }, { transform: 'translateX(0)' }], {
        duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
      }))
    return () => animations.forEach(animation => animation.cancel())
  }, [filtered])
  return { ref: filterBar, onScroll: () => { carousel.current.left = filterBar.current?.scrollLeft ?? 0 } }
}
