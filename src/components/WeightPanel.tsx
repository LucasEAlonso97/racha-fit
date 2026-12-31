import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  ChevronDown,
  Lock,
  Trash2,
} from 'lucide-react'

import {
  deleteWeight,
  loadWeights,
  saveWeight,
  type WeightEntry,
} from '../lib/bodyWeight'

import {
  formatDateKey,
} from '../utils/date'

type Props = {
  userId: string
  today: Date
}

const LIST_COLLAPSED = 5

function formatKg(value: number) {
  return value.toLocaleString('es-AR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

function formatShortDate(dateKey: string) {
  const [year, month, day] = dateKey
    .split('-')
    .map(Number)

  return new Date(year, month - 1, day)
    .toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
    })
    .replace('.', '')
}

function daysBetween(a: string, b: string) {
  const [ya, ma, da] = a.split('-').map(Number)
  const [yb, mb, db] = b.split('-').map(Number)

  return Math.round(
    (Date.UTC(yb, mb - 1, db) -
      Date.UTC(ya, ma - 1, da)) /
      86_400_000,
  )
}

/*
 * ========================================
 * PESO (PRIVADO)
 * ========================================
 *
 * Cargás tu peso y ves cómo cambia.
 * Solo lo ves vos: no aparece en el grupo,
 * el ranking ni el feed.
 */
function WeightPanel({
  userId,
  today,
}: Props) {
  const todayKey = formatDateKey(today)

  // undefined = cargando · null = falta la migración
  const [entries, setEntries] = useState<
    WeightEntry[] | null | undefined
  >(undefined)

  const [value, setValue] = useState('')
  const [date, setDate] = useState(todayKey)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showAll, setShowAll] = useState(false)
  // Historial plegado: arriba alcanza con
  // el último peso y el gráfico.
  const [historyOpen, setHistoryOpen] =
    useState(false)

  useEffect(() => {
    let alive = true

    loadWeights(userId).then((result) => {
      if (alive) {
        setEntries(result)
      }
    })

    return () => {
      alive = false
    }
  }, [userId])

  const list = useMemo(
    () => entries ?? [],
    [entries],
  )

  const latest = list[list.length - 1]

  /*
   * Diferencia con hace ~un mes: el
   * registro más nuevo que tenga al menos
   * 28 días menos que el último.
   */
  const monthAgo = useMemo(() => {
    if (!latest) {
      return undefined
    }

    return [...list]
      .reverse()
      .find(
        (entry) =>
          daysBetween(
            entry.date,
            latest.date,
          ) >= 28,
      )
  }, [list, latest])

  const first = list[0]

  /*
   * Gráfico: últimos 90 días con datos.
   */
  const chart = useMemo(() => {
    if (!latest) {
      return null
    }

    const points = list.filter(
      (entry) =>
        daysBetween(
          entry.date,
          latest.date,
        ) <= 90,
    )

    if (points.length < 2) {
      return null
    }

    const width = 320
    const height = 120
    const pad = 10

    const min = Math.min(
      ...points.map((p) => p.weightKg),
    )
    const max = Math.max(
      ...points.map((p) => p.weightKg),
    )
    const range = Math.max(max - min, 1)

    const span = Math.max(
      daysBetween(
        points[0].date,
        latest.date,
      ),
      1,
    )

    const coords = points.map((p) => {
      const x =
        pad +
        (daysBetween(points[0].date, p.date) /
          span) *
          (width - pad * 2)

      const y =
        pad +
        (1 - (p.weightKg - min) / range) *
          (height - pad * 2)

      return { x, y }
    })

    return {
      width,
      height,
      path: coords
        .map(
          (c, i) =>
            `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`,
        )
        .join(' '),
      last: coords[coords.length - 1],
      min,
      max,
      from: points[0].date,
    }
  }, [list, latest])

  async function handleSave(
    event: React.FormEvent,
  ) {
    event.preventDefault()

    const kg = Number(
      value.replace(',', '.').trim(),
    )

    if (
      !Number.isFinite(kg) ||
      kg < 20 ||
      kg > 400
    ) {
      setError('Poné un peso entre 20 y 400 kg.')
      return
    }

    if (date > todayKey) {
      setError('No podés cargar una fecha futura.')
      return
    }

    setError('')
    setSaving(true)

    const saved = await saveWeight(
      userId,
      date,
      Math.round(kg * 10) / 10,
    )

    setSaving(false)

    if (!saved) {
      setError('No se pudo guardar. Probá de nuevo.')
      return
    }

    setEntries((current) =>
      [
        ...(current ?? []).filter(
          (entry) => entry.date !== saved.date,
        ),
        saved,
      ].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
    )

    setValue('')
    setDate(todayKey)
  }

  async function handleDelete(id: string) {
    const ok = await deleteWeight(id)

    if (ok) {
      setEntries((current) =>
        (current ?? []).filter(
          (entry) => entry.id !== id,
        ),
      )
    }
  }

  if (entries === null) {
    return (
      <section className="rounded-[24px] bg-white p-4 text-center shadow-sm">
        <p className="font-bold text-zinc-800">
          Todavía no está disponible
        </p>
        <p className="mt-1 text-sm text-zinc-500">
          Falta activar esta sección. Probá
          más tarde.
        </p>
      </section>
    )
  }

  const recent = [...list].reverse()
  const visible = showAll
    ? recent
    : recent.slice(0, LIST_COLLAPSED)

  function diffLabel(diff: number) {
    if (Math.abs(diff) < 0.05) {
      return 'Igual'
    }

    return `${diff > 0 ? '+' : '−'}${formatKg(Math.abs(diff))} kg`
  }

  return (
    <div className="space-y-4">
      {/* CARGAR */}
      <section className="rounded-[24px] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-black text-zinc-800">
            Tu peso
          </h2>

          <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-600">
            <Lock
              size={12}
              aria-hidden="true"
            />
            Solo lo ves vos
          </span>
        </div>

        <form
          onSubmit={handleSave}
          className="mt-4 grid grid-cols-2 items-end gap-3"
        >
          <label className="flex min-w-0 flex-col gap-1">
            <span className="text-xs font-bold text-zinc-500">
              Peso (kg)
            </span>
            <input
              type="text"
              inputMode="decimal"
              placeholder={
                latest
                  ? formatKg(latest.weightKg)
                  : '70,5'
              }
              value={value}
              onChange={(event) =>
                setValue(event.target.value)
              }
              className="h-12 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 text-base font-bold text-zinc-800 outline-none focus:border-violet-400"
            />
          </label>

          <label className="flex min-w-0 flex-col gap-1">
            <span className="text-xs font-bold text-zinc-500">
              Fecha
            </span>
            <input
              type="date"
              value={date}
              max={todayKey}
              onChange={(event) =>
                setDate(
                  event.target.value ||
                    todayKey,
                )
              }
              className="time-input block h-12 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 text-base font-bold text-zinc-800 outline-none focus:border-violet-400"
            />
          </label>

          <button
            type="submit"
            disabled={
              saving || !value.trim()
            }
            className="col-span-2 h-12 w-full rounded-2xl bg-violet-500 text-base font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
          >
            {saving
              ? 'Guardando…'
              : 'Guardar'}
          </button>
        </form>

        {error && (
          <p className="mt-2 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}
      </section>

      {entries === undefined && (
        <div className="h-40 animate-pulse rounded-[28px] bg-white shadow-sm" />
      )}

      {/* RESUMEN Y GRÁFICO */}
      {latest && (
        <section className="rounded-[24px] bg-white p-4 shadow-sm">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-violet-50 p-3">
              <p className="text-xs font-bold text-zinc-500">
                Último
              </p>
              <p className="mt-1 text-lg font-black text-violet-600">
                {formatKg(latest.weightKg)}
              </p>
              <p className="text-xs text-zinc-500">
                {formatShortDate(latest.date)}
              </p>
            </div>

            <div className="rounded-2xl bg-zinc-50 p-3">
              <p className="text-xs font-bold text-zinc-500">
                Vs. hace un mes
              </p>
              <p className="mt-1 whitespace-nowrap text-base font-black text-zinc-800">
                {monthAgo
                  ? diffLabel(
                      latest.weightKg -
                        monthAgo.weightKg,
                    )
                  : '—'}
              </p>
            </div>

            <div className="rounded-2xl bg-zinc-50 p-3">
              <p className="text-xs font-bold text-zinc-500">
                Desde el inicio
              </p>
              <p className="mt-1 whitespace-nowrap text-base font-black text-zinc-800">
                {first && first.id !== latest.id
                  ? diffLabel(
                      latest.weightKg -
                        first.weightKg,
                    )
                  : '—'}
              </p>
            </div>
          </div>

          {chart ? (
            <div className="mt-4">
              <svg
                viewBox={`0 0 ${chart.width} ${chart.height}`}
                className="h-32 w-full"
                role="img"
                aria-label={`Peso de los últimos 90 días, entre ${formatKg(chart.min)} y ${formatKg(chart.max)} kg`}
              >
                <path
                  d={chart.path}
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={chart.last.x}
                  cy={chart.last.y}
                  r="5"
                  fill="#8b5cf6"
                />
              </svg>

              <div className="mt-1 flex justify-between text-xs text-zinc-500">
                <span>
                  {formatShortDate(chart.from)}
                </span>
                <span>
                  Mín {formatKg(chart.min)} · Máx{' '}
                  {formatKg(chart.max)}
                </span>
                <span>
                  {latest.date === todayKey
                    ? 'Hoy'
                    : formatShortDate(latest.date)}
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-zinc-500">
              Cargá tu peso otro día y vas a
              ver el gráfico.
            </p>
          )}
        </section>
      )}

      {/* HISTORIAL */}
      {recent.length > 0 && (
        <section className="rounded-[24px] bg-white p-4 shadow-sm">
          <button
            type="button"
            aria-expanded={historyOpen}
            onClick={() =>
              setHistoryOpen((open) => !open)
            }
            className="flex w-full items-center justify-between text-left"
          >
            <span className="text-sm font-black tracking-wider text-zinc-500">
              HISTORIAL ({recent.length})
            </span>

            <ChevronDown
              size={18}
              aria-hidden="true"
              className={`text-zinc-400 transition ${
                historyOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {historyOpen && (
          <>
          <ul className="mt-2 divide-y divide-zinc-100">
            {visible.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between py-2"
              >
                <span className="text-sm text-zinc-600">
                  {formatShortDate(entry.date)}
                </span>

                <div className="flex items-center gap-2">
                  <span className="font-bold text-zinc-800">
                    {formatKg(entry.weightKg)} kg
                  </span>

                  <button
                    type="button"
                    aria-label={`Borrar el peso del ${formatShortDate(entry.date)}`}
                    onClick={() =>
                      handleDelete(entry.id)
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-red-500"
                  >
                    <Trash2
                      size={16}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {recent.length > LIST_COLLAPSED && (
            <button
              type="button"
              onClick={() =>
                setShowAll((open) => !open)
              }
              className="mt-2 w-full rounded-2xl bg-zinc-100 py-2.5 text-sm font-bold text-zinc-600"
            >
              {showAll
                ? 'Ver menos'
                : `Ver ${recent.length - LIST_COLLAPSED} más`}
            </button>
          )}
          </>
          )}
        </section>
      )}
    </div>
  )
}

export default WeightPanel
