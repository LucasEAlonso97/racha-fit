import { supabase } from './supabase'

import type {
  PetMood,
  PetSpecies,
  PetStage,
} from '../components/pets/PetArt'

import type { ActivitiesByDate, User } from '../types'
import { addDays, formatDateKey, getWeekDates } from '../utils/date'
import { isPausedOn } from './pauseRegistry'

/*
 * ========================================
 * MASCOTA DEL GRUPO
 * ========================================
 *
 * Migración 20261227120000 (columnas
 * pet_species / pet_name en groups y las
 * funciones set_group_pet y
 * group_pet_progress).
 */

export type GroupPet = {
  species: PetSpecies
  name: string
  progress: number
}

export const PET_INFO: Record<
  PetSpecies,
  { name: string; what: string; emoji: string }
> = {
  saturnino: { name: 'Saturnino', what: 'el elefante marino', emoji: '🦭' },
  carpi: { name: 'Carpi', what: 'el carpincho', emoji: '🦫' },
  yagua: { name: 'Yagua', what: 'el yaguareté', emoji: '🐆' },
  pingo: { name: 'Pingo', what: 'el pingüino', emoji: '🐧' },
}

export const PET_SPECIES: PetSpecies[] = [
  'saturnino',
  'carpi',
  'yagua',
  'pingo',
]

/*
 * Crece con cada día que alguien del grupo
 * se mueve (días-persona desde que se
 * eligió).
 */
const STAGES: { stage: PetStage; from: number; label: string }[] = [
  { stage: 'baby', from: 0, label: 'Cría' },
  { stage: 'young', from: 20, label: 'Joven' },
  { stage: 'adult', from: 60, label: 'Adulto' },
]

export function getPetStage(progress: number) {
  let index = 0

  STAGES.forEach((item, i) => {
    if (progress >= item.from) index = i
  })

  const current = STAGES[index]
  const next = STAGES[index + 1] ?? null

  return {
    stage: current.stage,
    label: current.label,
    index,
    next,
    toNext: next ? next.from - progress : 0,
    percent: next
      ? Math.round(
          ((progress - current.from) / (next.from - current.from)) * 100,
        )
      : 100,
  }
}

/*
 * Ánimo según cómo viene el grupo (sin
 * contar a quien está en pausa):
 *  - dormido: nadie se movió ni hoy ni ayer
 *  - eufórico: todos cumplieron la meta de
 *    la semana, o todos se movieron hoy
 *  - contento: al menos la mitad se movió
 *    en los últimos 3 días
 *  - triste: el resto
 */
export function getPetMood(
  activities: ActivitiesByDate,
  users: User[],
  today: Date,
): PetMood {
  const todayKey = formatDateKey(today)
  const members = users.filter((user) => !isPausedOn(user.id, todayKey))

  if (members.length === 0) {
    return 'sleepy'
  }

  const moved = (userId: string, date: Date) =>
    (activities[formatDateKey(date)]?.[userId]?.length ?? 0) > 0

  const yesterday = addDays(today, -1)
  const twoDaysAgo = addDays(today, -2)

  const anyRecent = members.some(
    (user) => moved(user.id, today) || moved(user.id, yesterday),
  )

  if (!anyRecent) {
    return 'sleepy'
  }

  const weekDates = getWeekDates(today)

  const allMetGoal = members.every((user) => {
    const days = weekDates.filter((date) => moved(user.id, date)).length
    return days >= (user.weeklyGoal ?? 4)
  })

  const allToday = members.every((user) => moved(user.id, today))

  if (allMetGoal || allToday) {
    return 'ecstatic'
  }

  const activeRecently = members.filter(
    (user) =>
      moved(user.id, today) ||
      moved(user.id, yesterday) ||
      moved(user.id, twoDaysAgo),
  ).length

  return activeRecently / members.length >= 0.5 ? 'happy' : 'sad'
}

const MESSAGES: Record<PetSpecies, Record<PetMood, string>> = {
  saturnino: {
    sleepy: 'Zzz… me quedé dormido en la playa. ¿Nadie se mueve hoy?',
    sad: 'Estoy medio bajón… me hace falta verlos entrenar 🥲',
    happy: '¡Qué lindo verlos moverse! Sigan así 🌊',
    ecstatic: '¡QUÉ SEMANA, BANDA! No entro en la playa de la alegría 🎉',
  },
  carpi: {
    sleepy: 'Re tranqui todo… demasiado tranqui. ¿Hoy nadie?',
    sad: 'Hasta un carpincho se aburre si nadie entrena 😕',
    happy: 'Buena onda total. Así me gusta 🍊',
    ecstatic: '¡Increíble! Ni yo estoy tan zen como ustedes de motivados 🙌',
  },
  yagua: {
    sleepy: '¿Y la garra? Hace dos días que nadie se mueve.',
    sad: 'Así no se gana nada. ¡Vamos que se puede! 🐾',
    happy: 'Eso es actitud. ¡A no aflojar!',
    ecstatic: '¡ROAAAR! ¡Equipo imparable! 🏆',
  },
  pingo: {
    sleepy: 'Brrr… me estoy congelando de tan quieto. ¿Alguien entrena?',
    sad: 'Tengo frío y ganas de verlos moverse 🥶',
    happy: '¡Qué calorcito da verlos entrenar! 🧣',
    ecstatic: '¡Estoy a full! ¡Hasta me quiero sacar la bufanda! 🎉',
  },
}

export function getPetMessage(species: PetSpecies, mood: PetMood) {
  return MESSAGES[species][mood]
}

export const MOOD_LABEL: Record<PetMood, string> = {
  sleepy: 'Dormido',
  sad: 'Triste',
  happy: 'Contento',
  ecstatic: 'Eufórico',
}

/*
 * ========================================
 * BASE
 * ========================================
 */

/* null = el grupo todavía no eligió · 'unavailable' = falta la migración */
export async function loadGroupPet(
  groupId: string,
): Promise<GroupPet | null | 'unavailable'> {
  const { data, error } = await supabase
    .from('groups')
    .select('pet_species, pet_name')
    .eq('id', groupId)
    .maybeSingle()

  if (error) {
    return 'unavailable'
  }

  const row = data as { pet_species: PetSpecies | null; pet_name: string | null } | null

  if (!row?.pet_species) {
    return null
  }

  const progress = await supabase.rpc('group_pet_progress', {
    p_group_id: groupId,
  })

  return {
    species: row.pet_species,
    name: row.pet_name || PET_INFO[row.pet_species].name,
    progress: typeof progress.data === 'number' ? progress.data : 0,
  }
}

export async function saveGroupPet(
  groupId: string,
  species: PetSpecies,
  name: string,
) {
  const { error } = await supabase.rpc('set_group_pet', {
    p_group_id: groupId,
    p_species: species,
    p_name: name,
  })

  return error ? error.message || 'No se pudo guardar.' : null
}
