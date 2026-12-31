import { useEffect, useState } from 'react'

import { Bell, LoaderCircle } from 'lucide-react'

import {
  enablePushNotifications,
  supportsPushNotifications,
} from '../lib/pushNotifications'

import { showToast } from '../lib/feedback'
import { useBackToClose } from '../hooks/useBackToClose'

/*
 * ========================================
 * PEDIR AVISOS EN EL MOMENTO JUSTO
 * ========================================
 *
 * Justo después de cargar una actividad
 * (cuando más sentido tiene), una sola vez
 * por dispositivo y solo si nunca se
 * decidió sobre el permiso.
 */

const ASKED_KEY = 'racha-push-asked'

export const ACTIVITY_SAVED_EVENT = 'racha:activity-saved'

function alreadyAsked() {
  try {
    return localStorage.getItem(ASKED_KEY) === '1'
  } catch {
    return true
  }
}

function markAsked() {
  try {
    localStorage.setItem(ASKED_KEY, '1')
  } catch {
    // Sin almacenamiento: no pasa nada.
  }
}

function NotificationPrompt({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  useBackToClose(open, () => setOpen(false))

  useEffect(() => {
    const onSaved = () => {
      if (
        alreadyAsked() ||
        !supportsPushNotifications() ||
        typeof Notification === 'undefined' ||
        Notification.permission !== 'default'
      ) {
        return
      }

      markAsked()

      // Que primero se vea el festejo.
      window.setTimeout(() => setOpen(true), 1200)
    }

    window.addEventListener(ACTIVITY_SAVED_EVENT, onSaved)

    return () => {
      window.removeEventListener(ACTIVITY_SAVED_EVENT, onSaved)
    }
  }, [])

  if (!open) {
    return null
  }

  async function activate() {
    setSaving(true)

    try {
      await enablePushNotifications(userId)
      showToast('¡Listo! Te vamos a avisar.', 'success')
      setOpen(false)
    } catch (error) {
      showToast(
        error instanceof Error && error.message.includes('permiso')
          ? 'No diste permiso. Podés activarlos después en Perfil › Cuenta.'
          : 'No se pudieron activar. Probá desde Perfil › Cuenta.',
      )
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Activar avisos"
      className="fixed inset-0 z-[85] flex items-end justify-center bg-black/30"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-t-[32px] bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
          <Bell size={28} aria-hidden="true" />
        </div>

        <h2 className="mt-4 text-xl font-black text-zinc-800">
          ¿Te avisamos cuando tu grupo se mueva?
        </h2>

        <p className="mt-1 text-sm text-zinc-600">
          Cuando alguien carga una actividad, te reacciona o te manda un
          empujoncito. Los elegís en Perfil › Cuenta.
        </p>

        <button
          type="button"
          onClick={() => void activate()}
          disabled={saving}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 py-4 font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {saving && <LoaderCircle size={18} className="animate-spin" />}
          Activar avisos
        </button>

        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-2 w-full py-3 text-sm font-bold text-zinc-500"
        >
          Ahora no
        </button>
      </div>
    </div>
  )
}

export default NotificationPrompt
