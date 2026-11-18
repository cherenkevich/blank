import { useLayoutEffect, useRef } from 'react'
import type { PointerEvent, RefObject } from 'react'

type Intent = { id: number; x: number; y: number; touch: boolean; axis: 'pending' | 'horizontal' | 'vertical' }

/** Let vertical swipes scroll; own a touch sequence only after horizontal intent. */
export function useHorizontalDrag(surface: RefObject<HTMLElement | null>) {
  const intent = useRef<Intent | null>(null)

  function classify(x: number, y: number) {
    const gesture = intent.current
    if (!gesture) return false
    if (gesture.axis === 'pending') {
      const dx = Math.abs(x - gesture.x)
      const dy = Math.abs(y - gesture.y)
      if (gesture.touch && dy >= 4 && dy > dx) gesture.axis = 'vertical'
      else if (dx >= 4 && (!gesture.touch || dx > dy)) gesture.axis = 'horizontal'
    }
    return gesture.axis === 'horizontal'
  }

  useLayoutEffect(() => {
    const element = surface.current
    if (!element) return
    const move = (event: TouchEvent) => {
      if (!intent.current) return
      if (event.touches.length !== 1) {
        intent.current.axis = 'vertical'
        return
      }
      const touch = event.touches[0]
      if (classify(touch.clientX, touch.clientY) && event.cancelable) event.preventDefault()
    }
    // React's delegated touch listener is passive. This listener is local to
    // the control and blocks scrolling only for a claimed horizontal gesture.
    element.addEventListener('touchmove', move, { passive: false })
    return () => { element.removeEventListener('touchmove', move); intent.current = null }
  }, [surface])

  return {
    start(event: PointerEvent<HTMLElement>) {
      intent.current = { id: event.pointerId, x: event.clientX, y: event.clientY, touch: event.pointerType === 'touch', axis: 'pending' }
    },
    move(event: PointerEvent<HTMLElement>) {
      return intent.current?.id === event.pointerId && classify(event.clientX, event.clientY)
    },
    scrolling() { return intent.current?.axis === 'vertical' },
    end() { intent.current = null },
  }
}
