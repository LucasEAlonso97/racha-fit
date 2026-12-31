import { useEffect, useState } from 'react'

/*
 * ========================================
 * ESTADO QUE SE RECUERDA
 * ========================================
 *
 * Como useState, pero se guarda en el celu:
 * al volver a entrar, la app te deja en la
 * misma pestaña donde estabas.
 */
export function useRememberedState<T extends string>(
  key: string,
  initial: T,
  allowed: readonly T[],
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(`racha-tab-${key}`) as T | null
      return saved && allowed.includes(saved) ? saved : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(`racha-tab-${key}`, value)
    } catch {
      // Sin almacenamiento: no pasa nada.
    }
  }, [key, value])

  return [value, setValue] as const
}
