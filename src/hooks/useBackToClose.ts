import { useEffect, useRef } from 'react'

/*
 * ========================================
 * "ATRÁS" CIERRA LA VENTANA
 * ========================================
 *
 * En Android (y con el gesto de volver), si
 * hay una ventana abierta, el botón atrás la
 * cierra en vez de salir de la app.
 *
 * Al abrir se agrega un paso al historial;
 * "atrás" lo saca y cierra. Si se cierra con
 * la X, se saca ese paso a mano.
 */
export function useBackToClose(
  open: boolean,
  onClose: () => void,
) {
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!open) {
      return
    }

    const marker = `racha-modal-${Date.now()}-${Math.random()}`
    let closedByBack = false

    window.history.pushState(
      { ...(window.history.state ?? {}), rachaModal: marker },
      '',
    )

    const onPopState = () => {
      if (window.history.state?.rachaModal === marker) {
        return
      }

      closedByBack = true
      closeRef.current()
    }

    window.addEventListener('popstate', onPopState)

    return () => {
      window.removeEventListener('popstate', onPopState)

      // Cerrada con la X: sacamos el paso que agregamos.
      if (
        !closedByBack &&
        window.history.state?.rachaModal === marker
      ) {
        window.history.back()
      }
    }
  }, [open])
}
