import { useRef, useState } from 'react'

const THRESHOLD = 72

/**
 * Tracks a horizontal touch drag and reports a live offset plus a committed
 * swipe direction once the threshold is crossed. Used for swipe-to-complete
 * (right) / swipe-to-delete (left) on mobile list rows.
 */
export function useSwipe({ onSwipeRight, onSwipeLeft } = {}) {
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startX = useRef(0)

  const handlers = {
    onTouchStart: (e) => {
      startX.current = e.touches[0].clientX
      setDragging(true)
    },
    onTouchMove: (e) => {
      const dx = e.touches[0].clientX - startX.current
      setOffset(dx)
    },
    onTouchEnd: () => {
      setDragging(false)
      if (offset > THRESHOLD) onSwipeRight?.()
      else if (offset < -THRESHOLD) onSwipeLeft?.()
      setOffset(0)
    }
  }

  return { offset, dragging, handlers }
}
