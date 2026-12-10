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
    <div className="mb-5">
      <p className="mb-2 font-bold text-zinc-800">
        Tema
      </p>

      <div
        role="radiogroup"
        aria-label="Tema de la app"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-zinc-100 p-1"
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
              className={`rounded-xl px-2 py-2.5 text-sm font-bold transition ${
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
