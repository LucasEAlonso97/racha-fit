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
/*
 * Ventanas que se están cerrando con la X
 * en este mismo instante. Si otra se abre
 * justo (ej.: del detalle del día a cargar
 * actividad), reusa ese paso del historial
 * en vez de apilar uno nuevo; si no, el
 * "atrás" del cierre le cerraba la nueva.
 */
const closingMarkers = new Set<string>()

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

    const current = window.history.state?.rachaModal

    if (current && closingMarkers.has(current)) {
      closingMarkers.delete(current)
      window.history.replaceState(
        { ...(window.history.state ?? {}), rachaModal: marker },
        '',
      )
    } else {
      window.history.pushState(
        { ...(window.history.state ?? {}), rachaModal: marker },
        '',
      )
    }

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
      // Se espera un instante por si otra
      // ventana se abre y reusa el paso.
      if (
        !closedByBack &&
        window.history.state?.rachaModal === marker
      ) {
        closingMarkers.add(marker)

        window.setTimeout(() => {
          if (!closingMarkers.has(marker)) {
            return
          }

          closingMarkers.delete(marker)

          if (window.history.state?.rachaModal === marker) {
            window.history.back()
          }
        }, 0)
      }
    }
  }, [open])
}
