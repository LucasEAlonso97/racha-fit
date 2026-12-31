import { useRef } from 'react'
import type { TouchEvent } from 'react'

/*
 * ========================================
 * DESLIZAR ENTRE PESTAÑAS
 * ========================================
 *
 * Deslizar con el dedo hacia la izquierda
 * pasa a la pestaña siguiente; hacia la
 * derecha, a la anterior.
 *
 * No se activa:
 * - si el dedo arranca pegado al borde
 *   (ahí está el "volver" del iPhone);
 * - dentro de algo que ya se desplaza de
 *   costado (calendario anual, carruseles);
 * - si el gesto es más vertical que
 *   horizontal (scroll normal);
 * - dentro de un modal o barra fija.
 */

const MIN_DISTANCE = 70
const EDGE = 28

function insideHorizontalScroller(
  target: EventTarget | null,
) {
  let node = target instanceof Element ? target : null

  while (node && node !== document.body) {
    if (node instanceof HTMLElement) {
      if (node.dataset.noSwipe !== undefined) {
        return true
      }

      if (
        node.tagName === 'INPUT' ||
        node.tagName === 'TEXTAREA'
      ) {
        return true
      }

      const style = getComputedStyle(node)
      const overflowX = style.overflowX

      // Modales y barras fijas.
      if (style.position === 'fixed') {
        return true
      }

      if (
        (overflowX === 'auto' || overflowX === 'scroll') &&
        node.scrollWidth > node.clientWidth + 2
      ) {
        return true
      }
    }

    node = node.parentElement
  }

  return false
}

export function useSwipeTabs<T extends string>(
  tabs: readonly T[],
  active: T,
  onChange: (tab: T) => void,
) {
  const start = useRef<{
    x: number
    y: number
  } | null>(null)

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0]

    if (
      !touch ||
      event.touches.length > 1 ||
      touch.clientX < EDGE ||
      touch.clientX > window.innerWidth - EDGE ||
      insideHorizontalScroller(event.target)
    ) {
      start.current = null
      return
    }

    start.current = {
      x: touch.clientX,
      y: touch.clientY,
    }
  }

  const onTouchEnd = (event: TouchEvent) => {
    const from = start.current
    start.current = null

    const touch = event.changedTouches[0]

    if (!from || !touch) {
      return
    }

    const dx = touch.clientX - from.x
    const dy = touch.clientY - from.y

    if (
      Math.abs(dx) < MIN_DISTANCE ||
      Math.abs(dx) < Math.abs(dy) * 2
    ) {
      return
    }

    const index = tabs.indexOf(active)
    const next = tabs[index + (dx < 0 ? 1 : -1)]

    if (next) {
      onChange(next)
    }
  }

  return {
    onTouchStart,
    onTouchEnd,
  }
}
