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
    emoji: '🦭',
    title: 'Mascota del grupo',
    text: 'Elegí entre Saturnino, Carpi, Yagua o Pingo. Crece cuando el grupo se mueve y se pone triste si nadie entrena.',
  },
  {
    emoji: '🏖️',
    title: 'Modo pausa',
    text: '¿Vacaciones o lesión? Activalo en Perfil › Meta y tu racha no se corta.',
  },
  {
    emoji: '✍️',
    title: 'Tu propósito 2027',
    text: 'Escribilo en Perfil. Tu grupo lo ve y te puede alentar 💪.',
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
