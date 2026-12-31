import { useState } from 'react'

import {
  getThemePreference,
  setThemePreference,
  type ThemePreference,
} from '../lib/theme'

const OPTIONS: {
  id: ThemePreference
  label: string
}[] = [
  { id: 'light', label: 'Claro' },
  { id: 'dark', label: 'Oscuro' },
  { id: 'system', label: 'Automático' },
]

/*
 * Elegir el tema de la app. "Automático"
 * sigue lo que tenga configurado el celu.
 */
function ThemePicker() {
  const [preference, setPreference] =
    useState<ThemePreference>(
      getThemePreference,
    )

  function choose(next: ThemePreference) {
    setPreference(next)
    setThemePreference(next)
  }

  return (
    <div className="flex min-h-14 items-center justify-between gap-3 py-2">
      <p className="font-bold text-zinc-800">
        Tema
      </p>

      <div
        role="radiogroup"
        aria-label="Tema de la app"
        className="grid grid-cols-3 gap-0.5 rounded-xl bg-zinc-100 p-0.5"
      >
        {OPTIONS.map((option) => {
          const selected =
            option.id === preference

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() =>
                choose(option.id)
              }
              className={`min-h-9 rounded-lg px-2.5 text-xs font-bold transition ${
                selected
                  ? 'bg-white text-violet-600 shadow-sm'
                  : 'text-zinc-500'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default ThemePicker
