import { useEffect, useState } from 'react'

import { LoaderCircle, Pencil } from 'lucide-react'

import {
  getGoalYear,
  loadYearlyGoal,
  saveYearlyGoal,
  toggleCheer,
  type YearlyGoal,
} from '../lib/yearlyGoals'

type Props = {
  userId: string
  currentUserId: string
  // En el perfil de otro: solo lectura + alentar.
  readOnly?: boolean
  name?: string
}

/*
 * ========================================
 * PROPÓSITO DEL AÑO
 * ========================================
 *
 * Propio: se escribe y se edita.
 * De otro: se lee y se lo alienta con 💪.
 */
function YearlyGoalCard({
  userId,
  currentUserId,
  readOnly = false,
  name,
}: Props) {
  const year = getGoalYear()

  const [goal, setGoal] = useState<
    YearlyGoal | null | 'unavailable' | undefined
  >(undefined)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true

    loadYearlyGoal(userId, currentUserId, year).then((result) => {
      if (!alive) return

      setGoal(result)
      setDraft(result && result !== 'unavailable' ? result.goal : '')
      setEditing(!readOnly && result === null)
    })

    return () => {
      alive = false
    }
  }, [userId, currentUserId, year, readOnly])

  if (goal === undefined || goal === 'unavailable') {
    return null
  }

  // De otro y no escribió nada: no mostramos nada.
  if (readOnly && goal === null) {
    return null
  }

  async function save() {
    setSaving(true)
    setError('')

    const problem = await saveYearlyGoal(userId, draft, year)

    setSaving(false)

    if (problem) {
      setError(problem)
      return
    }

    setGoal(
      draft.trim()
        ? {
            goal: draft.trim(),
            cheers: goal && goal !== 'unavailable' ? goal.cheers : 0,
            cheeredByMe: false,
          }
        : null,
    )
    setEditing(!draft.trim())
  }

  async function cheer() {
    if (!goal || goal === 'unavailable') return

    const next = !goal.cheeredByMe

    setGoal({
      ...goal,
      cheeredByMe: next,
      cheers: goal.cheers + (next ? 1 : -1),
    })

    const ok = await toggleCheer(userId, next, year)

    if (!ok) {
      setGoal(goal)
    }
  }

  return (
    <section className="my-4 rounded-[24px] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold tracking-wider text-violet-600">
          {readOnly
            ? `PROPÓSITO ${year} DE ${(name ?? '').toUpperCase()}`
            : `TU PROPÓSITO ${year}`}
        </p>

        {!readOnly && goal && !editing && (
          <button
            type="button"
            aria-label="Editar propósito"
            onClick={() => setEditing(true)}
            className="-my-3 -mr-2 flex h-11 w-11 items-center justify-center rounded-full text-zinc-400 transition active:bg-zinc-100"
          >
            <Pencil size={15} />
          </button>
        )}
      </div>

      {editing ? (
        <div className="mt-2">
          <label className="sr-only" htmlFor="yearly-goal">
            Tu propósito {year}
          </label>
          <textarea
            id="yearly-goal"
            value={draft}
            maxLength={120}
            rows={2}
            placeholder="Ej: correr 10 km, no faltar ningún lunes…"
            onChange={(event) => setDraft(event.target.value)}
            className="w-full resize-none rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-base font-semibold text-zinc-800 outline-none focus:border-violet-400"
          />

          {error && (
            <p className="mt-1 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || !draft.trim()}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 py-3 font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
          >
            {saving && <LoaderCircle size={17} className="animate-spin" />}
            Guardar propósito
          </button>
        </div>
      ) : (
        goal && (
          <div className="mt-2">
            <p className="text-lg font-black leading-snug text-zinc-800">
              “{goal.goal}”
            </p>

            {(readOnly || goal.cheers > 0) && (
            <div className="mt-3 flex items-center justify-between gap-3">
              {readOnly && (
                <button
                  type="button"
                  aria-pressed={goal.cheeredByMe}
                  onClick={() => void cheer()}
                  className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition active:scale-95 ${
                    goal.cheeredByMe
                      ? 'bg-orange-500 text-white'
                      : 'bg-orange-50 text-orange-700'
                  }`}
                >
                  💪 {goal.cheeredByMe ? 'Lo alentaste' : 'Alentar'}
                </button>
              )}

              {goal.cheers > 0 && (
                <span className="text-sm font-semibold text-zinc-500">
                  💪 {goal.cheers}{' '}
                  {goal.cheers === 1 ? 'aliento' : 'alientos'}
                </span>
              )}
            </div>
            )}
          </div>
        )
      )}
    </section>
  )
}

export default YearlyGoalCard
