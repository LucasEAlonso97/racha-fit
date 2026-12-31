import { useEffect, useState } from 'react'

import { LoaderCircle } from 'lucide-react'

import {
  endPause,
  loadPauseDaysLeft,
  pausesAvailable,
  startPause,
  usePauses,
} from '../lib/pauses'

import {
  formatPauseDate,
  getActivePause,
  PAUSE_EMOJI,
  type PauseKind,
} from '../lib/pauseRegistry'

import { addDays, formatDateKey } from '../utils/date'

type Props = {
  userId: string
}

const KINDS: { id: PauseKind; label: string }[] = [
  { id: 'vacation', label: '🏖️ Vacaciones' },
  { id: 'injury', label: '🩹 Lesión o enfermo' },
]

/*
 * ========================================
 * MODO PAUSA
 * ========================================
 *
 * Vacaciones o lesión: la racha no se corta,
 * no se gastan comodines, no llegan
 * recordatorios y en el ranking aparecés al
 * final con tu cartelito. Hasta 14 días
 * seguidos y 30 por año.
 */
function PauseSettings({ userId }: Props) {
  const pauses = usePauses()
  const today = new Date()
  const todayKey = formatDateKey(today)
  const maxKey = formatDateKey(addDays(today, 13))

  const active = getActivePause(pauses, userId, todayKey)

  const [kind, setKind] = useState<PauseKind>('vacation')
  const [endsOn, setEndsOn] = useState(
    formatDateKey(addDays(today, 6)),
  )
  const [daysLeft, setDaysLeft] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true

    loadPauseDaysLeft().then((value) => {
      if (alive) setDaysLeft(value)
    })

    return () => {
      alive = false
    }
  }, [active?.id])

  if (!pausesAvailable()) {
    return null
  }

  async function activate() {
    setError('')
    setSaving(true)

    const result = await startPause(kind, endsOn)

    setSaving(false)

    if (!result.ok) {
      setError(result.message)
    }
  }

  async function finish() {
    setSaving(true)
    await endPause(userId, todayKey)
    setSaving(false)
  }

  return (
    <section className="my-4 rounded-[24px] bg-white p-4 shadow-sm">
      <h2 className="text-lg font-black text-zinc-800">
        Modo pausa
      </h2>

      {active ? (
        <div className="mt-3">
          <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-4">
            <span className="text-3xl" aria-hidden="true">
              {PAUSE_EMOJI[active.kind]}
            </span>
            <div className="min-w-0">
              <p className="font-bold text-zinc-800">
                {active.kind === 'vacation'
                  ? 'Estás de vacaciones'
                  : 'Te estás recuperando'}
              </p>
              <p className="text-sm text-zinc-600">
                Hasta el {formatPauseDate(active.ends_on)}. Tu racha
                está a salvo.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void finish()}
            disabled={saving}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-100 py-3 font-bold text-zinc-600 transition active:scale-[0.98] disabled:opacity-50"
          >
            {saving && (
              <LoaderCircle size={17} className="animate-spin" />
            )}
            Volví antes
          </button>
        </div>
      ) : (
        <div className="mt-1">
          <p className="text-sm text-zinc-500">
            Tu racha no se corta y no te llegan recordatorios.
            {daysLeft !== null &&
              ` Te quedan ${daysLeft} días este año.`}
          </p>

          <div
            role="radiogroup"
            aria-label="Motivo de la pausa"
            className="mt-3 grid grid-cols-2 gap-2"
          >
            {KINDS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={kind === option.id}
                onClick={() => setKind(option.id)}
                className={`min-h-12 rounded-2xl px-2 text-sm font-bold transition ${
                  kind === option.id
                    ? 'bg-violet-100 text-violet-700 ring-2 ring-violet-400'
                    : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label className="mt-3 flex items-center justify-between gap-3">
            <span className="font-semibold text-zinc-700">
              Vuelvo el
            </span>
            <input
              type="date"
              value={endsOn}
              min={todayKey}
              max={maxKey}
              onChange={(event) =>
                setEndsOn(event.target.value || todayKey)
              }
              className="h-12 rounded-2xl border border-zinc-200 bg-zinc-50 px-3 text-base text-zinc-800 outline-none focus:border-violet-400"
            />
          </label>

          {error && (
            <p className="mt-2 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => void activate()}
            disabled={saving || daysLeft === 0}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 py-3.5 font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
          >
            {saving && (
              <LoaderCircle size={17} className="animate-spin" />
            )}
            Activar pausa
          </button>
        </div>
      )}
    </section>
  )
}

export default PauseSettings
