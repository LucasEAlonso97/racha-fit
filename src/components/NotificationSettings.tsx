import {
  useEffect,
  useState,
} from 'react'

import {
  Bell,
  BellRing,
  Check,
  ChevronDown,
  Clock3,
  LoaderCircle,
  Save,
  Smartphone,
} from 'lucide-react'

import {
  supabase,
} from '../lib/supabase'

import {
  enablePushNotifications,
  getCurrentDevicePushStatus,
  supportsPushNotifications,
} from '../lib/pushNotifications'

type Props = {
  userId: string
}

/*
 * Avisos del grupo que cada uno puede
 * apagar (migración 20261219120000).
 */
type NoticeKey =
  | 'notify_group_activity'
  | 'notify_social'
  | 'notify_joined'

const NOTICES: {
  key: NoticeKey
  label: string
}[] = [
  {
    key: 'notify_group_activity',
    label: 'Cuando alguien del grupo se mueve',
  },
  {
    key: 'notify_social',
    label: 'Reacciones, comentarios y empujoncitos',
  },
  {
    key: 'notify_joined',
    label: 'Cuando alguien se suma al grupo',
  },
]

type NoticePrefs = Record<NoticeKey, boolean>

const DEFAULT_NOTICES: NoticePrefs = {
  notify_group_activity: true,
  notify_social: true,
  notify_joined: true,
}

const DEFAULT_TIME_1 =
  '13:00'

const DEFAULT_TIME_2 =
  '20:30'

function normalizeTime(
  value:
    string | null,
  fallback:
    string,
) {
  if (
    !value
  ) {
    return fallback
  }

  return value.slice(
    0,
    5,
  )
}

function NotificationSettings({
  userId,
}: Props) {
  /*
   * ========================================
   * PUSH
   * ========================================
   */

  const [open, setOpen] = useState(false)

  const [
    enabled,
    setEnabled,
  ] =
    useState(
      false,
    )

  const [
    loading,
    setLoading,
  ] =
    useState(
      true,
    )

  const [
    activating,
    setActivating,
  ] =
    useState(
      false,
    )

  /*
   * ========================================
   * HORARIOS
   * ========================================
   */

  const [
    time1,
    setTime1,
  ] =
    useState(
      DEFAULT_TIME_1,
    )

  const [
    time2,
    setTime2,
  ] =
    useState(
      DEFAULT_TIME_2,
    )

  const [
    savedTime1,
    setSavedTime1,
  ] =
    useState(
      DEFAULT_TIME_1,
    )

  const [
    savedTime2,
    setSavedTime2,
  ] =
    useState(
      DEFAULT_TIME_2,
    )

  const [
    savingTimes,
    setSavingTimes,
  ] =
    useState(
      false,
    )

  const [
    timesSaved,
    setTimesSaved,
  ] =
    useState(
      false,
    )

  const [
    error,
    setError,
  ] =
    useState<
      string | null
    >(
      null,
    )

  const [notices, setNotices] =
    useState<NoticePrefs>(DEFAULT_NOTICES)

  // false = falta correr la migración
  const [noticesAvailable, setNoticesAvailable] =
    useState(true)

  const supported =
    supportsPushNotifications()

  /*
   * ========================================
   * CARGAR CONFIGURACIÓN
   * ========================================
   */

  useEffect(() => {
    let cancelled =
      false

    const load =
      async () => {
        setLoading(
          true,
        )

        setError(
          null,
        )

        try {
          const deviceEnabled =
            await getCurrentDevicePushStatus(
              userId,
            )

          type PrefsRow = {
            first_notification_time: string | null
            second_notification_time: string | null
          } & Partial<Record<NoticeKey, boolean | null>>

          let data: PrefsRow | null = null
          let withNotices = true

          const full = await supabase
            .from('notification_preferences')
            .select(
              'first_notification_time, second_notification_time, notify_group_activity, notify_social, notify_joined',
            )
            .eq('user_id', userId)
            .maybeSingle()

          if (full.error) {
            // Sin las columnas nuevas todavía.
            withNotices = false

            const basic = await supabase
              .from('notification_preferences')
              .select(
                'first_notification_time, second_notification_time',
              )
              .eq('user_id', userId)
              .maybeSingle()

            if (basic.error) {
              throw basic.error
            }

            data = basic.data as PrefsRow | null
          } else {
            data = full.data as PrefsRow | null
          }

          if (!cancelled) {
            setNoticesAvailable(withNotices)
            setNotices({
              notify_group_activity:
                data?.notify_group_activity !== false,
              notify_social:
                data?.notify_social !== false,
              notify_joined:
                data?.notify_joined !== false,
            })
          }

          const loadedTime1 =
            normalizeTime(
              data?.first_notification_time ??
                null,
              DEFAULT_TIME_1,
            )

          const loadedTime2 =
            normalizeTime(
              data?.second_notification_time ??
                null,
              DEFAULT_TIME_2,
            )

          if (
            cancelled
          ) {
            return
          }

          setEnabled(
            deviceEnabled,
          )

          setTime1(
            loadedTime1,
          )

          setTime2(
            loadedTime2,
          )

          setSavedTime1(
            loadedTime1,
          )

          setSavedTime2(
            loadedTime2,
          )
        } catch (
          caughtError
        ) {
          console.error(
            'Error cargando configuración de notificaciones:',
            caughtError,
          )

          if (
            !cancelled
          ) {
            setError(
              'No pudimos cargar la configuración de notificaciones.',
            )
          }
        } finally {
          if (
            !cancelled
          ) {
            setLoading(
              false,
            )
          }
        }
      }

    void load()

    return () => {
      cancelled =
        true
    }
  }, [
    userId,
  ])

  /*
   * ========================================
   * ACTIVAR PUSH
   * ========================================
   */

  const handleEnable =
    async () => {
      setActivating(
        true,
      )

      setError(
        null,
      )

      try {
        await enablePushNotifications(
          userId,
        )

        const deviceEnabled =
          await getCurrentDevicePushStatus(
            userId,
          )

        setEnabled(
          deviceEnabled,
        )

        if (
          !deviceEnabled
        ) {
          setError(
            'La suscripción se creó, pero no pudimos verificar este dispositivo.',
          )
        }
      } catch (
        caughtError
      ) {
        console.error(
          'Error activando push:',
          caughtError,
        )

        setEnabled(
          false,
        )

        setError(
          caughtError instanceof
            Error
            ? caughtError.message
            : 'No pudimos activar las notificaciones.',
        )
      } finally {
        setActivating(
          false,
        )
      }
    }

  /*
   * ========================================
   * GUARDAR HORARIOS
   * ========================================
   */

  const saveTimes =
    async () => {
      setError(
        null,
      )

      setTimesSaved(
        false,
      )

      if (
        !time1 ||
        !time2
      ) {
        setError(
          'Elegí los dos horarios.',
        )

        return
      }

      if (
        time1 ===
        time2
      ) {
        setError(
          'Los dos recordatorios tienen que tener horarios distintos.',
        )

        return
      }

      setSavingTimes(
        true,
      )

      const timezone =
        Intl.DateTimeFormat()
          .resolvedOptions()
          .timeZone ||
        'America/Argentina/Buenos_Aires'

      const {
        error:
          saveError,
      } =
        await supabase
          .from(
            'notification_preferences',
          )
          .upsert(
            {
              user_id:
                userId,

              first_notification_time:
                time1,

              second_notification_time:
                time2,

              timezone,

              updated_at:
                new Date()
                  .toISOString(),
            },
            {
              onConflict:
                'user_id',
            },
          )

      setSavingTimes(
        false,
      )

      if (
        saveError
      ) {
        console.error(
          'Error guardando horarios:',
          saveError,
        )

        setError(
          'No pudimos guardar tus horarios.',
        )

        return
      }

      setSavedTime1(
        time1,
      )

      setSavedTime2(
        time2,
      )

      setTimesSaved(
        true,
      )

      window.setTimeout(
        () => {
          setTimesSaved(
            false,
          )
        },
        2500,
      )
    }

  /*
   * ========================================
   * INTERRUPTORES DE AVISOS
   * ========================================
   */

  const toggleNotice =
    async (key: NoticeKey) => {
      const next = !notices[key]
      const previous = notices

      setNotices({ ...notices, [key]: next })
      setError(null)

      const timezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone ||
        'America/Argentina/Buenos_Aires'

      const { error: saveError } = await supabase
        .from('notification_preferences')
        .upsert(
          {
            user_id: userId,
            first_notification_time: savedTime1,
            second_notification_time: savedTime2,
            timezone,
            [key]: next,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' },
        )

      if (saveError) {
        console.error('Error guardando aviso:', saveError)
        setNotices(previous)
        setError('No pudimos guardar ese cambio.')
      }
    }

  /*
   * ========================================
   * ¿CAMBIÓ?
   * ========================================
   */

  const timesChanged =
    time1 !==
      savedTime1 ||
    time2 !==
      savedTime2

  /*
   * ========================================
   * LOADING
   * ========================================
   */

  if (
    loading
  ) {
    return (
      <div className="flex min-h-14 items-center gap-3 border-t border-zinc-100 py-3">
        <LoaderCircle
          size={20}
          className="animate-spin text-violet-500"
        />

        <p className="text-sm font-bold text-zinc-500">
          Verificando avisos...
        </p>
      </div>
    )
  }

  /*
   * ========================================
   * UI
   * ========================================
   *
   * Plegado: solo el renglón con el estado.
   * Si no están activados, el botón para
   * activarlos queda siempre a la vista.
   */

  return (
    <div className="border-t border-zinc-100 py-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            enabled
              ? 'bg-violet-100 text-violet-600'
              : 'bg-zinc-100 text-zinc-500'
          }`}
        >
          {enabled ? <BellRing size={18} /> : <Bell size={18} />}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block font-bold text-zinc-800">
            Avisos
          </span>
          <span className="block text-xs text-zinc-500">
            {enabled
              ? `Activados · recordatorio ${time1}`
              : 'Desactivados en este celu'}
          </span>
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 text-zinc-400 transition ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {!enabled && !open && (
        <button
          type="button"
          onClick={handleEnable}
          disabled={activating || !supported}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 py-3 font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {activating ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Bell size={18} />
          )}
          {activating ? 'Activando...' : 'Activar en este celu'}
        </button>
      )}

      {open && (
      <div className="pb-4">
      {/* ESTADO */}

      {enabled ? (
        <div className="mt-1 rounded-2xl bg-emerald-50 px-4 py-3">
          <div className="flex items-center gap-2">
            <Smartphone
              size={
                17
              }
              className="text-emerald-600"
            />

            <p className="text-sm font-bold text-emerald-600">
              Activadas en este
              dispositivo
            </p>
          </div>

          <p className="mt-1 text-xs text-emerald-500">
            Podés recibirlas incluso
            con Racha cerrada.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={
            handleEnable
          }
          disabled={
            activating ||
            !supported
          }
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 py-3.5 font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {activating ? (
            <>
              <LoaderCircle
                size={
                  18
                }
                className="animate-spin"
              />

              Activando...
            </>
          ) : (
            <>
              <Bell
                size={
                  18
                }
              />

              Activar en este
              dispositivo
            </>
          )}
        </button>
      )}

      {/* ================================= */}
      {/* RECORDATORIO */}
      {/* ================================= */}

      <div className="mt-5 border-t border-zinc-100 pt-5">
        <label className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-bold text-zinc-800">
            <Clock3
              size={18}
              className="text-violet-500"
              aria-hidden="true"
            />
            Recordatorio del día
          </span>

          <input
            type="time"
            value={time1}
            onChange={(event) => {
              setTime1(event.target.value)
              setTimesSaved(false)
            }}
            className="time-input block w-36 min-w-0 appearance-none rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-center text-base font-bold text-zinc-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />
        </label>

        <p className="mt-2 text-xs text-zinc-500">
          Y a las {time2} te avisamos si tu
          racha está en peligro.
        </p>

        {timesChanged && (
          <button
            type="button"
            onClick={() => void saveTimes()}
            disabled={savingTimes}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-100 py-3 font-bold text-violet-600 transition active:scale-[0.98] disabled:opacity-50"
          >
            {savingTimes ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}
            {savingTimes
              ? 'Guardando...'
              : 'Guardar horario'}
          </button>
        )}

        {timesSaved && !timesChanged && (
          <p className="mt-3 flex items-center justify-center gap-1 text-sm font-bold text-emerald-600">
            <Check size={16} />
            Horario guardado
          </p>
        )}
      </div>

      {/* ================================= */}
      {/* AVISOS DEL GRUPO */}
      {/* ================================= */}

      {noticesAvailable && (
        <div className="mt-5 border-t border-zinc-100 pt-5">
          <p className="mb-2 text-xs font-bold tracking-wider text-zinc-500">
            AVISARME
          </p>

          <ul className="divide-y divide-zinc-100">
            {NOTICES.map((notice) => (
              <li key={notice.key}>
                <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-2">
                  <span className="text-sm font-semibold text-zinc-700">
                    {notice.label}
                  </span>

                  <input
                    type="checkbox"
                    role="switch"
                    checked={notices[notice.key]}
                    onChange={() =>
                      void toggleNotice(notice.key)
                    }
                    className="peer sr-only"
                  />

                  <span
                    aria-hidden="true"
                    className={`relative h-7 w-12 shrink-0 rounded-full transition peer-focus-visible:ring-4 peer-focus-visible:ring-violet-200 ${
                      notices[notice.key]
                        ? 'bg-violet-500'
                        : 'bg-zinc-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-[#ffffff] shadow transition-all ${
                        notices[notice.key]
                          ? 'left-6'
                          : 'left-1'
                      }`}
                    />
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!supported && (
        <p className="mt-3 text-xs font-semibold leading-relaxed text-orange-500">
          Este dispositivo o
          navegador todavía no
          permite activar las
          notificaciones de Racha.
        </p>
      )}

      {error && (
        <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3">
          <p className="text-xs font-bold leading-relaxed text-red-500">
            {
              error
            }
          </p>
        </div>
      )}
      </div>
      )}
    </div>
  )
}

export default NotificationSettings