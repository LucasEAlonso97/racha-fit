import type { ActivitiesByDate } from '../types'

/*
 * ========================================
 * ¿YA PASÓ SU PRIMERA SEMANA?
 * ========================================
 *
 * Comodines y regalos son difíciles de
 * entender el primer día. Se muestran recién
 * cuando la primera actividad tiene al menos
 * 7 días, o si ya tiene comodines.
 */
export function shouldShowRewards(
  activities: ActivitiesByDate,
  userId: string,
  todayKey: string,
  wildcardBalance: number | null,
) {
  if ((wildcardBalance ?? 0) > 0) {
    return true
  }

  let first: string | null = null

  for (const [dateKey, byUser] of Object.entries(activities)) {
    if ((byUser[userId]?.length ?? 0) > 0) {
      if (!first || dateKey < first) {
        first = dateKey
      }
    }
  }

  if (!first) {
    return false
  }

  const [y1, m1, d1] = first.split('-').map(Number)
  const [y2, m2, d2] = todayKey.split('-').map(Number)

  const days = Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) /
      86_400_000,
  )

  return days >= 7
}
