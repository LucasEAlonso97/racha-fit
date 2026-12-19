/*
 * ========================================
 * NOVEDADES DE LA VERSIÓN
 * ========================================
 *
 * Se muestran una sola vez por versión.
 * Para una versión nueva: actualizar
 * WHATS_NEW y "version" en package.json.
 */

export const WHATS_NEW = [
  {
    emoji: '🔔',
    title: 'Avisos del grupo',
    text: 'Te avisamos cuando alguien del grupo se mueve, te reacciona, te comenta o te manda un empujoncito. Los elegís en Perfil › Cuenta.',
  },
  {
    emoji: '✨',
    title: 'Más simple',
    text: 'Menos pestañas: Inicio tiene Semana y Movimientos, las novedades están en la campanita y Perfil tiene 3 secciones.',
  },
]

const STORAGE_KEY =
  'racha-whats-new-seen'

/*
 * localStorage puede fallar (modo
 * privado, etc.): en ese caso no se
 * muestra, para no insistir cada vez.
 */
export function shouldShowWhatsNew() {
  try {
    return (
      window.localStorage.getItem(
        STORAGE_KEY,
      ) !== __APP_VERSION__
    )
  } catch {
    return false
  }
}

export function markWhatsNewSeen() {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      __APP_VERSION__,
    )
  } catch {
    // Sin storage: no pasa nada.
  }
}
