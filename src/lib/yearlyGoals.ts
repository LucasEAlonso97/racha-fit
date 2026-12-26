import { supabase } from './supabase'

/*
 * ========================================
 * PROPÓSITO DEL AÑO
 * ========================================
 *
 * Migración 20261227120000 (yearly_goals y
 * yearly_goal_cheers). Desde mediados de
 * diciembre ya se escribe el del año que
 * viene.
 */

export function getGoalYear(today = new Date()) {
  return today.getMonth() === 11 && today.getDate() >= 15
    ? today.getFullYear() + 1
    : today.getFullYear()
}

/* Enero (y fin de diciembre): momento de escribirlo. */
export function isGoalSeason(today = new Date()) {
  return (
    today.getMonth() === 0 ||
    (today.getMonth() === 11 && today.getDate() >= 26)
  )
}

export type YearlyGoal = {
  goal: string
  cheers: number
  cheeredByMe: boolean
}

function isMissing(error: { code?: string } | null) {
  return error?.code === '42P01' || error?.code === 'PGRST205'
}

/* null = no escribió · 'unavailable' = falta la migración */
export async function loadYearlyGoal(
  userId: string,
  currentUserId: string,
  year = getGoalYear(),
): Promise<YearlyGoal | null | 'unavailable'> {
  const { data, error } = await supabase
    .from('yearly_goals')
    .select('goal')
    .eq('user_id', userId)
    .eq('year', year)
    .maybeSingle()

  if (error) {
    if (!isMissing(error)) console.error('loadYearlyGoal', error)
    return 'unavailable'
  }

  if (!data) {
    return null
  }

  const { data: cheers } = await supabase
    .from('yearly_goal_cheers')
    .select('user_id')
    .eq('goal_user_id', userId)
    .eq('year', year)

  const list = (cheers ?? []) as { user_id: string }[]

  return {
    goal: (data as { goal: string }).goal,
    cheers: list.length,
    cheeredByMe: list.some((cheer) => cheer.user_id === currentUserId),
  }
}

export async function saveYearlyGoal(
  userId: string,
  goal: string,
  year = getGoalYear(),
) {
  const text = goal.trim()

  if (!text) {
    const { error } = await supabase
      .from('yearly_goals')
      .delete()
      .eq('user_id', userId)
      .eq('year', year)

    return error ? 'No se pudo borrar.' : null
  }

  const { error } = await supabase.from('yearly_goals').upsert(
    {
      user_id: userId,
      year,
      goal: text,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,year' },
  )

  return error ? 'No se pudo guardar.' : null
}

export async function toggleCheer(
  goalUserId: string,
  cheer: boolean,
  year = getGoalYear(),
) {
  if (cheer) {
    const { error } = await supabase
      .from('yearly_goal_cheers')
      .insert({ goal_user_id: goalUserId, year })

    return !error || error.code === '23505'
  }

  const { data: auth } = await supabase.auth.getUser()

  const { error } = await supabase
    .from('yearly_goal_cheers')
    .delete()
    .eq('goal_user_id', goalUserId)
    .eq('year', year)
    .eq('user_id', auth.user?.id ?? '')

  return !error
}
