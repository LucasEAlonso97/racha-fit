import type {
  LucideIcon,
} from 'lucide-react'

import {
  Award,
  BicepsFlexed,
  Bike,
  CalendarCheck2,
  CalendarDays,
  CalendarHeart,
  Camera,
  Compass,
  Crown,
  Dumbbell,
  Flame,
  Flower2,
  Footprints,
  Gift,
  Goal,
  Heart,
  Hourglass,
  Medal,
  MessageCircle,
  Moon,
  Mountain,
  Music,
  PartyPopper,
  Rocket,
  Shield,
  Shuffle,
  Sparkles,
  Star,
  Sunrise,
  Target,
  Timer,
  Trophy,
  Waves,
  Zap,
} from 'lucide-react'

import type {
  ActivitiesByDate,
} from '../types'

import {
  getBestStreak,
} from './activityStats'

/*
 * ========================================
 * LOGROS
 * ========================================
 *
 * La misma lista está en la base, en
 * achievement_catalog() (migración
 * 20261125180000_logros_con_regalos.sql,
 * actualizada en 20261227180000_mas_logros.sql),
 * que es la que verifica al reclamar. Si se
 * agrega o cambia un logro, hay que
 * cambiarlo en los dos lados.
 *
 * Regalos según dificultad:
 *   easy   -> nada
 *   medium -> 1 comodín
 *   hard   -> 1 comodín + corona 7 días
 */

export type AchievementMetric =
  | 'activities'
  | 'days'
  | 'minutes'
  | 'streak'
  | 'gym'
  | 'walks'
  | 'runs'
  | 'rides'
  | 'football'
  | 'swims'
  | 'mindful'
  | 'racket'
  | 'strength'
  | 'boxing'
  | 'dance'
  | 'climbing'
  | 'variety'
  | 'mornings'
  | 'nights'
  | 'sundays'
  | 'fullweeks'
  | 'longest'
  | 'reactions_given'
  | 'reactions_received'
  | 'comments_given'
  | 'photos'
  | 'newyear'
  | 'christmas'
  | 'january'

export type AchievementTier =
  | 'easy'
  | 'medium'
  | 'hard'

export type AchievementDefinition = {
  id: string
  title: string
  description: string
  metric: AchievementMetric
  goal: number
  icon: LucideIcon
  tier: AchievementTier
}

export type Achievement =
  AchievementDefinition & {
    current: number
    unlocked: boolean
  }

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-activity',
    title: 'Primera actividad',
    description: 'Registraste tu primer movimiento.',
    metric: 'activities',
    goal: 1,
    icon: Dumbbell,
    tier: 'easy',
  },
  {
    id: 'three-days',
    title: 'Ya arrancaste',
    description: 'Sumaste movimiento en 3 días.',
    metric: 'days',
    goal: 3,
    icon: CalendarCheck2,
    tier: 'easy',
  },
  {
    id: 'three-streak',
    title: 'En racha',
    description: 'Llegaste a 3 días seguidos.',
    metric: 'streak',
    goal: 3,
    icon: Flame,
    tier: 'easy',
  },
  {
    id: 'ten-activities',
    title: 'Diez y contando',
    description: 'Registraste 10 actividades.',
    metric: 'activities',
    goal: 10,
    icon: Medal,
    tier: 'easy',
  },
  {
    id: 'five-hours',
    title: 'Cinco horas',
    description: 'Acumulaste 300 minutos moviéndote.',
    metric: 'minutes',
    goal: 300,
    icon: Timer,
    tier: 'easy',
  },
  {
    id: 'seven-streak',
    title: 'Una semana entera',
    description: 'Mantuviste una racha de 7 días.',
    metric: 'streak',
    goal: 7,
    icon: Trophy,
    tier: 'medium',
  },
  {
    id: 'twenty-five-activities',
    title: 'No aflojás',
    description: 'Registraste 25 actividades.',
    metric: 'activities',
    goal: 25,
    icon: Dumbbell,
    tier: 'medium',
  },
  {
    id: 'ten-active-days',
    title: 'Diez días',
    description: 'Te moviste en 10 días distintos.',
    metric: 'days',
    goal: 10,
    icon: CalendarCheck2,
    tier: 'easy',
  },
  {
    id: 'ten-hours',
    title: 'Diez horas',
    description: 'Acumulaste 600 minutos moviéndote.',
    metric: 'minutes',
    goal: 600,
    icon: Timer,
    tier: 'medium',
  },
  {
    id: 'fourteen-streak',
    title: 'Dos semanas',
    description: 'Llegaste a 14 días seguidos.',
    metric: 'streak',
    goal: 14,
    icon: Flame,
    tier: 'medium',
  },
  {
    id: 'fifty-activities',
    title: 'Imparable',
    description: 'Registraste 50 actividades.',
    metric: 'activities',
    goal: 50,
    icon: Medal,
    tier: 'medium',
  },
  {
    id: 'thirty-active-days',
    title: 'Un mes en movimiento',
    description: 'Te moviste en 30 días distintos.',
    metric: 'days',
    goal: 30,
    icon: Trophy,
    tier: 'medium',
  },
  {
    id: 'seventy-five-activities',
    title: 'Modo constante',
    description: 'Registraste 75 actividades.',
    metric: 'activities',
    goal: 75,
    icon: Award,
    tier: 'medium',
  },
  {
    id: 'hundred-activities',
    title: 'Centenario',
    description: 'Llegaste a 100 actividades.',
    metric: 'activities',
    goal: 100,
    icon: Trophy,
    tier: 'medium',
  },
  {
    id: 'two-hundred-activities',
    title: 'Máquina',
    description: 'Registraste 200 actividades.',
    metric: 'activities',
    goal: 200,
    icon: Crown,
    tier: 'medium',
  },
  {
    id: 'three-sixty-five-activities',
    title: 'No parás más',
    description: 'Llegaste a 365 actividades.',
    metric: 'activities',
    goal: 365,
    icon: Star,
    tier: 'hard',
  },
  {
    id: 'fifty-active-days',
    title: '50 días sumando',
    description: 'Te moviste en 50 días distintos.',
    metric: 'days',
    goal: 50,
    icon: CalendarCheck2,
    tier: 'medium',
  },
  {
    id: 'hundred-active-days',
    title: '100 días',
    description: 'Llegaste a 100 días activos.',
    metric: 'days',
    goal: 100,
    icon: CalendarCheck2,
    tier: 'hard',
  },
  {
    id: 'one-eighty-active-days',
    title: 'Medio año',
    description: 'Sumaste movimiento en 180 días.',
    metric: 'days',
    goal: 180,
    icon: Award,
    tier: 'hard',
  },
  {
    id: 'three-sixty-five-active-days',
    title: '365 días sumando',
    description: 'Te moviste en 365 días distintos.',
    metric: 'days',
    goal: 365,
    icon: Crown,
    tier: 'hard',
  },
  {
    id: 'twenty-hours',
    title: '20 horas',
    description: 'Acumulaste 1.200 minutos moviéndote.',
    metric: 'minutes',
    goal: 1200,
    icon: Timer,
    tier: 'medium',
  },
  {
    id: 'fifty-hours',
    title: '50 horas',
    description: 'Acumulaste 3.000 minutos.',
    metric: 'minutes',
    goal: 3000,
    icon: Timer,
    tier: 'medium',
  },
  {
    id: 'hundred-hours',
    title: '100 horas',
    description: 'Acumulaste 6.000 minutos en movimiento.',
    metric: 'minutes',
    goal: 6000,
    icon: Award,
    tier: 'hard',
  },
  {
    id: 'two-hundred-hours',
    title: '200 horas',
    description: 'Acumulaste 12.000 minutos.',
    metric: 'minutes',
    goal: 12000,
    icon: Crown,
    tier: 'hard',
  },
  {
    id: 'twenty-one-streak',
    title: 'Tres semanas',
    description: 'Llegaste a 21 días seguidos.',
    metric: 'streak',
    goal: 21,
    icon: Flame,
    tier: 'medium',
  },
  {
    id: 'thirty-streak',
    title: 'Un mes sin cortar',
    description: 'Mantuviste una racha de 30 días.',
    metric: 'streak',
    goal: 30,
    icon: Flame,
    tier: 'hard',
  },
  {
    id: 'sixty-streak',
    title: 'Dos meses',
    description: 'Llegaste a 60 días seguidos.',
    metric: 'streak',
    goal: 60,
    icon: Trophy,
    tier: 'hard',
  },
  {
    id: 'hundred-streak',
    title: 'Racha legendaria',
    description: 'Alcanzaste 100 días seguidos.',
    metric: 'streak',
    goal: 100,
    icon: Crown,
    tier: 'hard',
  },
  {
    id: 'ten-gym',
    title: 'Modo gym',
    description: 'Registraste 10 sesiones de Gym.',
    metric: 'gym',
    goal: 10,
    icon: Dumbbell,
    tier: 'medium',
  },
  {
    id: 'twenty-five-gym',
    title: 'Fierros',
    description: 'Registraste 25 sesiones de Gym.',
    metric: 'gym',
    goal: 25,
    icon: Dumbbell,
    tier: 'medium',
  },
  {
    id: 'ten-walks',
    title: 'Paso a paso',
    description: 'Registraste 10 caminatas.',
    metric: 'walks',
    goal: 10,
    icon: Footprints,
    tier: 'medium',
  },
  {
    id: 'twenty-five-walks',
    title: 'Caminante',
    description: 'Registraste 25 caminatas.',
    metric: 'walks',
    goal: 25,
    icon: Footprints,
    tier: 'medium',
  },
  {
    id: 'ten-runs',
    title: 'A correr',
    description: 'Registraste 10 salidas a correr.',
    metric: 'runs',
    goal: 10,
    icon: Zap,
    tier: 'medium',
  },
  {
    id: 'twenty-five-runs',
    title: 'Corredor constante',
    description: 'Registraste 25 salidas a correr.',
    metric: 'runs',
    goal: 25,
    icon: Zap,
    tier: 'medium',
  },
  {
    id: 'ten-rides',
    title: 'Sobre ruedas',
    description: 'Registraste 10 actividades en bicicleta.',
    metric: 'rides',
    goal: 10,
    icon: Bike,
    tier: 'medium',
  },
  {
    id: 'twenty-five-rides',
    title: 'A puro pedal',
    description: 'Registraste 25 actividades en bicicleta.',
    metric: 'rides',
    goal: 25,
    icon: Bike,
    tier: 'medium',
  },
  {
    id: 'ten-football',
    title: 'Picadito',
    description: 'Jugaste 10 partidos de fútbol.',
    metric: 'football',
    goal: 10,
    icon: Goal,
    tier: 'medium',
  },
  {
    id: 'twenty-five-football',
    title: 'Crack del barrio',
    description: 'Jugaste 25 partidos de fútbol.',
    metric: 'football',
    goal: 25,
    icon: Trophy,
    tier: 'medium',
  },
  {
    id: 'ten-swims',
    title: 'Al agua',
    description: 'Nadaste 10 veces.',
    metric: 'swims',
    goal: 10,
    icon: Waves,
    tier: 'medium',
  },
  {
    id: 'twenty-five-swims',
    title: 'Pez',
    description: 'Nadaste 25 veces.',
    metric: 'swims',
    goal: 25,
    icon: Waves,
    tier: 'medium',
  },
  {
    id: 'ten-mindful',
    title: 'Respirá',
    description: '10 clases de yoga o pilates.',
    metric: 'mindful',
    goal: 10,
    icon: Flower2,
    tier: 'medium',
  },
  {
    id: 'twenty-five-mindful',
    title: 'Zen total',
    description: '25 clases de yoga o pilates.',
    metric: 'mindful',
    goal: 25,
    icon: Flower2,
    tier: 'medium',
  },
  {
    id: 'ten-racket',
    title: 'Revés',
    description: '10 partidos de pádel o tenis.',
    metric: 'racket',
    goal: 10,
    icon: Target,
    tier: 'medium',
  },
  {
    id: 'twenty-five-racket',
    title: 'Match point',
    description: '25 partidos de pádel o tenis.',
    metric: 'racket',
    goal: 25,
    icon: Target,
    tier: 'medium',
  },
  {
    id: 'ten-strength',
    title: 'Puro core',
    description: '10 entrenamientos de funcional o calistenia.',
    metric: 'strength',
    goal: 10,
    icon: BicepsFlexed,
    tier: 'medium',
  },
  {
    id: 'twenty-five-strength',
    title: 'Peso pluma',
    description: '25 entrenamientos de funcional o calistenia.',
    metric: 'strength',
    goal: 25,
    icon: BicepsFlexed,
    tier: 'medium',
  },
  {
    id: 'ten-boxing',
    title: 'Guantes puestos',
    description: '10 entrenamientos de boxeo.',
    metric: 'boxing',
    goal: 10,
    icon: Shield,
    tier: 'medium',
  },
  {
    id: 'ten-dance',
    title: 'Pista abierta',
    description: 'Bailaste 10 veces.',
    metric: 'dance',
    goal: 10,
    icon: Music,
    tier: 'medium',
  },
  {
    id: 'ten-climbing',
    title: 'Hasta la cima',
    description: 'Escalaste 10 veces.',
    metric: 'climbing',
    goal: 10,
    icon: Mountain,
    tier: 'medium',
  },
  {
    id: 'three-sports',
    title: 'Todoterreno',
    description: 'Probaste 3 deportes distintos.',
    metric: 'variety',
    goal: 3,
    icon: Shuffle,
    tier: 'easy',
  },
  {
    id: 'five-sports',
    title: 'Explorador',
    description: 'Probaste 5 deportes distintos.',
    metric: 'variety',
    goal: 5,
    icon: Compass,
    tier: 'medium',
  },
  {
    id: 'eight-sports',
    title: 'Mil caras',
    description: 'Probaste 8 deportes distintos.',
    metric: 'variety',
    goal: 8,
    icon: Sparkles,
    tier: 'hard',
  },
  {
    id: 'ten-mornings',
    title: 'Madrugador',
    description: '10 actividades cargadas antes de las 8.',
    metric: 'mornings',
    goal: 10,
    icon: Sunrise,
    tier: 'medium',
  },
  {
    id: 'ten-nights',
    title: 'Búho',
    description: '10 actividades cargadas después de las 21.',
    metric: 'nights',
    goal: 10,
    icon: Moon,
    tier: 'medium',
  },
  {
    id: 'ten-sundays',
    title: 'Ni el domingo',
    description: 'Te moviste 10 domingos.',
    metric: 'sundays',
    goal: 10,
    icon: CalendarDays,
    tier: 'medium',
  },
  {
    id: 'full-week',
    title: 'Semana completa',
    description: 'Te moviste los 7 días de una semana.',
    metric: 'fullweeks',
    goal: 1,
    icon: CalendarCheck2,
    tier: 'medium',
  },
  {
    id: 'two-hour-session',
    title: 'Maratónico',
    description: 'Una actividad de 2 horas o más.',
    metric: 'longest',
    goal: 120,
    icon: Hourglass,
    tier: 'medium',
  },
  {
    id: 'three-hour-session',
    title: 'Ultra',
    description: 'Una actividad de 3 horas o más.',
    metric: 'longest',
    goal: 180,
    icon: Rocket,
    tier: 'hard',
  },
  {
    id: 'twenty-five-reactions-given',
    title: 'Buena onda',
    description: 'Le diste 25 reacciones al grupo.',
    metric: 'reactions_given',
    goal: 25,
    icon: Heart,
    tier: 'medium',
  },
  {
    id: 'ten-comments',
    title: 'Comentarista',
    description: 'Dejaste 10 comentarios.',
    metric: 'comments_given',
    goal: 10,
    icon: MessageCircle,
    tier: 'easy',
  },
  {
    id: 'fifty-reactions-received',
    title: 'Inspirador',
    description: 'Recibiste 50 reacciones.',
    metric: 'reactions_received',
    goal: 50,
    icon: Star,
    tier: 'medium',
  },
  {
    id: 'ten-photos',
    title: 'Fotógrafo',
    description: '10 actividades con foto.',
    metric: 'photos',
    goal: 10,
    icon: Camera,
    tier: 'easy',
  },
  {
    id: 'new-year',
    title: 'Año nuevo, vida nueva',
    description: 'Te moviste un 1 de enero.',
    metric: 'newyear',
    goal: 1,
    icon: PartyPopper,
    tier: 'easy',
  },
  {
    id: 'christmas',
    title: 'Navidad activa',
    description: 'Te moviste un 25 de diciembre.',
    metric: 'christmas',
    goal: 1,
    icon: Gift,
    tier: 'easy',
  },
  {
    id: 'january-twelve',
    title: 'Arranque con todo',
    description: '12 días activos en un mismo enero.',
    metric: 'january',
    goal: 12,
    icon: CalendarHeart,
    tier: 'medium',
  },
]

export function tierHasGift(
  tier: AchievementTier,
) {
  return tier !== 'easy'
}

export function giftLabel(
  tier: AchievementTier,
) {
  if (tier === 'hard') {
    return '1 comodín + corona 7 días'
  }

  if (tier === 'medium') {
    return '1 comodín'
  }

  return null
}

/*
 * Métricas nuevas (v3.9). Mismo criterio que
 * achievement_metric_value() en la base
 * (migración 20261227180000_mas_logros.sql).
 */
function getExtraMetrics(
  activities: ActivitiesByDate,
  userId: string,
) {
  const dates = Object.keys(activities).filter(
    (dateKey) => (activities[dateKey]?.[userId]?.length ?? 0) > 0,
  )

  const mine = dates.flatMap((dateKey) =>
    (activities[dateKey][userId] ?? []).map((activity) => ({
      dateKey,
      activity,
    })),
  )

  const others = Object.values(activities).flatMap((day) =>
    Object.entries(day)
      .filter(([id]) => id !== userId)
      .flatMap(([, list]) => list),
  )

  /* Hora local en que se cargó, solo si fue el mismo día. */
  const loggedHour = (dateKey: string, createdAt?: string) => {
    if (!createdAt) return null

    const created = new Date(createdAt)

    if (Number.isNaN(created.getTime())) return null

    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Argentina/Buenos_Aires',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(created)

    const get = (type: string) =>
      parts.find((part) => part.type === type)?.value ?? ''

    const localDate = `${get('year')}-${get('month')}-${get('day')}`

    return localDate === dateKey ? Number(get('hour')) : null
  }

  const hours = mine.map(({ dateKey, activity }) =>
    loggedHour(dateKey, activity.created_at),
  )

  const dayOfWeek = (dateKey: string) => {
    const [y, m, d] = dateKey.split('-').map(Number)
    return new Date(y, m - 1, d).getDay()
  }

  /* Lunes de la semana de esa fecha. */
  const weekStart = (dateKey: string) => {
    const [y, m, d] = dateKey.split('-').map(Number)
    const date = new Date(y, m - 1, d)
    const offset = (date.getDay() + 6) % 7
    date.setDate(date.getDate() - offset)
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
  }

  const perWeek = new Map<string, number>()
  dates.forEach((dateKey) => {
    const key = weekStart(dateKey)
    perWeek.set(key, (perWeek.get(key) ?? 0) + 1)
  })

  const perJanuary = new Map<string, number>()
  dates
    .filter((dateKey) => dateKey.slice(5, 7) === '01')
    .forEach((dateKey) => {
      const year = dateKey.slice(0, 4)
      perJanuary.set(year, (perJanuary.get(year) ?? 0) + 1)
    })

  return {
    variety: new Set(
      mine
        .map(({ activity }) => String(activity.type).trim().toLowerCase())
        .filter((type) => type && type !== 'otra'),
    ).size,
    mornings: hours.filter((hour) => hour !== null && hour < 8).length,
    nights: hours.filter((hour) => hour !== null && hour >= 21).length,
    sundays: dates.filter((dateKey) => dayOfWeek(dateKey) === 0).length,
    fullweeks: [...perWeek.values()].filter((days) => days === 7).length,
    longest: mine.reduce(
      (max, { activity }) => Math.max(max, activity.duration),
      0,
    ),
    reactions_given: others.reduce(
      (total, activity) =>
        total +
        (activity.reactions ?? []).filter(
          (reaction) => reaction.user_id === userId,
        ).length,
      0,
    ),
    reactions_received: mine.reduce(
      (total, { activity }) =>
        total +
        (activity.reactions ?? []).filter(
          (reaction) => reaction.user_id !== userId,
        ).length,
      0,
    ),
    comments_given: others.reduce(
      (total, activity) =>
        total +
        (activity.comments ?? []).filter(
          (comment) => comment.user_id === userId,
        ).length,
      0,
    ),
    photos: mine.filter(({ activity }) => Boolean(activity.photo_url)).length,
    newyear: dates.filter((dateKey) => dateKey.slice(5) === '01-01').length,
    christmas: dates.filter((dateKey) => dateKey.slice(5) === '12-25').length,
    january: Math.max(0, ...perJanuary.values()),
  }
}

export function getAchievementMetrics(
  activities: ActivitiesByDate,
  userId: string,
): Record<AchievementMetric, number> {
  const userActivities = Object.values(
    activities,
  ).flatMap(
    (day) => day[userId] ?? [],
  )

  const countType = (type: string) =>
    userActivities.filter(
      (activity) => activity.type === type,
    ).length

  return {
    activities: userActivities.length,
    days: Object.keys(activities).filter(
      (dateKey) =>
        (activities[dateKey]?.[userId] ??
          []).length > 0,
    ).length,
    minutes: userActivities.reduce(
      (total, activity) =>
        total + activity.duration,
      0,
    ),
    streak: getBestStreak(
      activities,
      userId,
    ),
    gym: countType('Gym'),
    walks: countType('Caminata'),
    runs: countType('Correr'),
    rides: countType('Bicicleta'),
    football: countType('Fútbol'),
    swims: countType('Natación'),
    mindful: countType('Yoga') + countType('Pilates'),
    racket: countType('Pádel') + countType('Tenis'),
    strength: countType('Funcional') + countType('Calistenia'),
    boxing: countType('Boxeo'),
    dance: countType('Baile'),
    climbing: countType('Escalada'),
    ...getExtraMetrics(activities, userId),
  }
}

export function getAchievements(
  activities: ActivitiesByDate,
  userId: string,
): Achievement[] {
  const metrics = getAchievementMetrics(
    activities,
    userId,
  )

  return ACHIEVEMENTS.map(
    (achievement) => {
      const current =
        metrics[achievement.metric]

      return {
        ...achievement,
        current,
        unlocked:
          current >= achievement.goal,
      }
    },
  )
}

/*
 * Cumplidos, con regalo y sin reclamar.
 */
export function getClaimableAchievements(
  achievements: Achievement[],
  claimed: Set<string>,
) {
  return achievements.filter(
    (achievement) =>
      achievement.unlocked &&
      tierHasGift(achievement.tier) &&
      !claimed.has(achievement.id),
  )
}
