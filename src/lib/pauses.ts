import { useSyncExternalStore } from 'react'

import { supabase } from './supabase'

import {
  getPauses,
  setPauses,
  subscribePauses,
  type Pause,
  type PauseKind,
} from './pauseRegistry'

/*
 * ========================================
 * MODO PAUSA (BASE)
 * ========================================
 *
 * Migración 20261227120000. Si todavía no
 * se corrió, todo devuelve "no disponible"
 * y la app sigue como antes.
 */

let available = true

function isMissing(error: { code?: string } | null) {
  return (
    error?.code === '42P01' ||
    error?.code === 'PGRST205' ||
    error?.code === 'PGRST202' ||
    error?.code === '42883'
  )
}

export function pausesAvailable() {
  return available
}

/* Pausas del último año de la gente de los grupos. */
export async function loadPauses(userIds: string[]) {
  if (userIds.length === 0) {
    setPauses([])
    return
  }

  const since = new Date()
  since.setFullYear(since.getFullYear() - 1)

  const { data, error } = await supabase
    .from('user_pauses')
    .select('id, user_id, kind, starts_on, ends_on')
    .in('user_id', userIds)
    .gte('ends_on', since.toISOString().slice(0, 10))

  if (error) {
    if (isMissing(error)) {
      available = false
    } else {
      console.error('loadPauses', error)
    }

    setPauses([])
    return
  }

  available = true
  setPauses((data ?? []) as Pause[])
}

export async function startPause(
  kind: PauseKind,
  endsOn: string,
): Promise<{ ok: true; pause: Pause } | { ok: false; message: string }> {
  const { data, error } = await supabase.rpc('start_pause', {
    p_kind: kind,
    p_ends_on: endsOn,
  })

  if (error || !data) {
    return {
      ok: false,
      message: error?.message || 'No se pudo activar la pausa.',
    }
  }

  const pause = data as Pause

  setPauses([
    ...getPauses().filter((p) => p.id !== pause.id),
    pause,
  ])

  return { ok: true, pause }
}

export async function endPause(userId: string, todayKey: string) {
  const { error } = await supabase.rpc('end_pause')

  if (error) {
    console.error('endPause', error)
    return false
  }

  // Igual que la base: termina ayer (o se borra si empezó hoy).
  const yesterday = new Date(`${todayKey}T12:00:00`)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayKey = yesterday.toISOString().slice(0, 10)

  setPauses(
    getPauses()
      .filter(
        (p) =>
          !(p.user_id === userId && p.starts_on >= todayKey),
      )
      .map((p) =>
        p.user_id === userId && p.ends_on >= todayKey
          ? { ...p, ends_on: yesterdayKey }
          : p,
      ),
  )

  return true
}

export async function loadPauseDaysLeft() {
  const { data, error } = await supabase.rpc('pause_days_left')

  if (error) {
    return null
  }

  return typeof data === 'number' ? data : null
}

export function usePauses() {
  return useSyncExternalStore(subscribePauses, getPauses)
}
