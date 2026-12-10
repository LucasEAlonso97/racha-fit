/*
 * ========================================
 * TEMA (CLARO / OSCURO / AUTOMÁTICO)
 * ========================================
 *
 * Se guarda en el celu (localStorage). El
 * script de index.html aplica la clase
 * "dark" antes de que cargue la app para
 * que no haya un parpadeo blanco; acá se
 * cambia desde Perfil y se sigue al celu
 * cuando está en automático.
 */

export type ThemePreference =
  | 'light'
  | 'dark'
  | 'system'

const KEY = 'racha-theme'

const THEME_COLOR = {
  light: '#8b5cf6',
  dark: '#14111a',
}

export function getThemePreference(): ThemePreference {
  try {
    const value = localStorage.getItem(KEY)

    if (
      value === 'light' ||
      value === 'dark' ||
      value === 'system'
    ) {
      return value
    }
  } catch {
    // Sin acceso al almacenamiento: automático.
  }

  return 'system'
}

function systemPrefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.(
      '(prefers-color-scheme: dark)',
    ).matches
  )
}

export function applyTheme(
  preference: ThemePreference = getThemePreference(),
) {
  const dark =
    preference === 'dark' ||
    (preference === 'system' &&
      systemPrefersDark())

  document.documentElement.classList.toggle(
    'dark',
    dark,
  )

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      'content',
      dark
        ? THEME_COLOR.dark
        : THEME_COLOR.light,
    )
}

export function setThemePreference(
  preference: ThemePreference,
) {
  try {
    localStorage.setItem(KEY, preference)
  } catch {
    // Si no se puede guardar, igual se aplica ahora.
  }

  applyTheme(preference)
}

/*
 * En automático, si el celu cambia de
 * claro a oscuro (o al revés), la app lo
 * sigue sin recargar.
 */
export function watchSystemTheme() {
  const media = window.matchMedia?.(
    '(prefers-color-scheme: dark)',
  )

  if (!media) {
    return () => {}
  }

  const onChange = () => {
    if (getThemePreference() === 'system') {
      applyTheme('system')
    }
  }

  media.addEventListener('change', onChange)

  return () =>
    media.removeEventListener(
      'change',
      onChange,
    )
}
