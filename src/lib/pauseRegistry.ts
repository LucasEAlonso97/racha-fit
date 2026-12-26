/*
 * ========================================
 * PAUSAS: REGISTRO EN MEMORIA
 * ========================================
 *
 * Las pausas (vacaciones o lesión) de la
 * gente de los grupos. Vive aparte (sin
 * Supabase) para que los cálculos de racha
 * lo puedan consultar sin depender de la
 * base.
 */

export type PauseKind = 'vacation' | 'injury'

export type Pause = {
  id: string
  user_id: string
  kind: PauseKind
  starts_on: string
  ends_on: string
}

let pauses: Pause[] = []
const listeners = new Set<() => void>()

export function setPauses(next: Pause[]) {
  pauses = next
  listeners.forEach((listener) => listener())
}

export function getPauses() {
  return pauses
}

export function subscribePauses(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

/* ¿Esta persona estaba en pausa ese día? */
export function isPausedOn(userId: string, dateKey: string) {
  return pauses.some(
    (pause) =>
      pause.user_id === userId &&
      pause.starts_on <= dateKey &&
      pause.ends_on >= dateKey,
  )
}

/* La pausa que tiene hoy (o null). */
export function getActivePause(
  list: Pause[],
  userId: string,
  todayKey: string,
) {
  return (
    list.find(
      (pause) =>
        pause.user_id === userId &&
        pause.starts_on <= todayKey &&
        pause.ends_on >= todayKey,
    ) ?? null
  )
}

export const PAUSE_EMOJI: Record<PauseKind, string> = {
  vacation: '🏖️',
  injury: '🩹',
}

export const PAUSE_LABEL: Record<PauseKind, string> = {
  vacation: 'De vacaciones',
  injury: 'Recuperándose',
}

/* "5 ene" */
export function formatPauseDate(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number)

  return new Date(year, month - 1, day)
    .toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
    })
    .replace('.', '')
}
