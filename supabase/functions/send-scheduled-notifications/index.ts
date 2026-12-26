/*
 * =====================================================================
 * Racha · send-scheduled-notifications
 * =====================================================================
 *
 * Corre cada 5 minutos (Cron de Supabase). Hace dos cosas:
 *
 *  1. RECORDATORIO DEL DÍA (horario elegido por cada uno).
 *  2. AVISO DE "TU RACHA ESTÁ EN PELIGRO" (20:30 por defecto): solo si
 *     todavía no cargaste nada hoy.
 *  (Ni 1 ni 2 si estás en modo pausa.)
 *  3. AVISOS DEL GRUPO: manda lo que la base anotó en push_outbox
 *     (alguien se movió, te reaccionaron, comentaron, te mandaron un
 *     empujoncito, alguien se sumó al grupo). Ver la migración
 *     20261219120000_avisos_del_grupo.sql.
 *
 * Reglas de los avisos del grupo:
 *  - Cada uno puede apagar cada tipo (notification_preferences).
 *  - De noche (22:00 a 9:00, hora de cada uno) no se manda nada:
 *      · "alguien se movió" se descarta (a la mañana ya no sirve);
 *      · el resto espera a la mañana.
 *  - "Alguien se movió": como máximo 2 por día, y si se juntan varios
 *    se manda uno solo ("Sofi y Tomi se movieron").
 *
 * Variables de entorno (Secrets): SUPABASE_URL,
 * SUPABASE_SERVICE_ROLE_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY.
 * =====================================================================
 */

import { createClient } from 'npm:@supabase/supabase-js@2'

import {
  sendNotification,
  type PushSubscription,
} from 'npm:web-push-neo@0.1.2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')!
const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')!

const supabase = createClient(supabaseUrl, serviceRoleKey)

const DEFAULT_TIMEZONE = 'America/Argentina/Buenos_Aires'

/* Noche: no molestar entre estas horas (hora local de cada uno). */
const QUIET_FROM = 22 * 60
const QUIET_TO = 9 * 60

/* "Alguien se movió": tope por día y vida útil del aviso. */
const GROUP_ACTIVITY_DAILY_MAX = 2
const GROUP_ACTIVITY_MAX_AGE_MS = 3 * 60 * 60 * 1000

/* El resto de los avisos vence a las 20 horas. */
const OTHER_MAX_AGE_MS = 20 * 60 * 60 * 1000

type NotificationPreference = {
  user_id: string
  enabled: boolean
  first_notification_time: string
  second_notification_time: string
  timezone: string
  notify_group_activity?: boolean | null
  notify_social?: boolean | null
  notify_joined?: boolean | null
}

type PushSubscriptionRow = {
  id: string
  endpoint: string
  p256dh: string
  auth: string
}

type OutboxRow = {
  id: number
  recipient_user_id: string
  kind: 'group_activity' | 'reaction' | 'comment' | 'nudge' | 'joined' | 'cheer'
  actor_name: string | null
  title: string
  body: string
  url: string
  created_at: string
}

/*
 * ========================================
 * HORA LOCAL DEL USUARIO
 * ========================================
 */

function getLocalDateTime(timezone: string, at = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })

  const parts = formatter.formatToParts(at)

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? ''

  const hour = Number(get('hour'))
  const minute = Number(get('minute'))

  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    hour,
    minute,
    minutes: hour * 60 + minute,
  }
}

function safeLocal(timezone: string | null | undefined, at = new Date()) {
  try {
    return getLocalDateTime(timezone || DEFAULT_TIMEZONE, at)
  } catch {
    return getLocalDateTime(DEFAULT_TIMEZONE, at)
  }
}

function timeToMinutes(value: string) {
  const [hour, minute] = value.split(':').map(Number)
  return hour * 60 + minute
}

/*
 * El Cron corre cada 5 minutos: una hora objetivo
 * "cuenta" durante los 5 minutos siguientes.
 */
function isInsideWindow(currentMinutes: number, targetMinutes: number) {
  const difference = currentMinutes - targetMinutes
  return difference >= 0 && difference < 5
}

function isQuietTime(localMinutes: number) {
  return localMinutes >= QUIET_FROM || localMinutes < QUIET_TO
}

function getPreviousDate(date: string) {
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() - 1)
  return value.toISOString().slice(0, 10)
}

/*
 * ========================================
 * ¿ENTRENÓ? ¿LA BANDA SE MOVIÓ?
 * ========================================
 */

async function hasUserActivity(userId: string, date: string) {
  const { data, error } = await supabase
    .from('activities')
    .select('id')
    .eq('user_id', userId)
    .eq('activity_date', date)
    .limit(1)

  if (error) throw error

  return (data?.length ?? 0) > 0
}

async function hasGroupActivity(userId: string, date: string) {
  const { data: memberships, error: membershipsError } = await supabase
    .from('group_members')
    .select('group_id')
    .eq('user_id', userId)

  if (membershipsError) throw membershipsError

  const groupIds = (memberships ?? []).map((m) => m.group_id)

  if (groupIds.length === 0) return false

  const { data, error } = await supabase
    .from('activities')
    .select('id')
    .in('group_id', groupIds)
    .eq('activity_date', date)
    .neq('user_id', userId)
    .limit(1)

  if (error) throw error

  return (data?.length ?? 0) > 0
}

/*
 * ========================================
 * RECORDATORIO DEL DÍA
 * ========================================
 */

async function buildSocialMessage(userId: string, date: string) {
  if (await hasUserActivity(userId, date)) {
    return {
      title: 'Racha ✅',
      body: 'Día sumado. Mirá cómo viene la banda.',
    }
  }

  if (await hasGroupActivity(userId, date)) {
    return {
      title: 'Racha 🔥',
      body: 'La banda ya se movió. ¿Vos qué onda?',
    }
  }

  return {
    title: 'Racha 👀',
    body: 'La banda todavía está quieta. ¿La arrancás vos?',
  }
}

/*
 * ========================================
 * TU RACHA ESTÁ EN PELIGRO
 * ========================================
 *
 * Si ya cargaste algo hoy, no se manda nada.
 */

async function buildClosingMessage(userId: string, date: string) {
  if (await hasUserActivity(userId, date)) {
    return null
  }

  if (await hasUserActivity(userId, getPreviousDate(date))) {
    return {
      title: 'Racha 🔥',
      body: 'Tu racha está en peligro: te queda hoy para mantenerla.',
    }
  }

  return {
    title: 'Racha 💪',
    body: 'Todavía estás a tiempo de sumar el día.',
  }
}

/*
 * ========================================
 * ENVIAR PUSH
 * ========================================
 */

async function sendPushes(
  userId: string,
  title: string,
  body: string,
  options: { url?: string; tag?: string } = {},
) {
  const { data, error } = await supabase
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('user_id', userId)

  if (error) throw error

  const subscriptions = (data ?? []) as PushSubscriptionRow[]

  if (subscriptions.length === 0) {
    return { sent: 0, total: 0 }
  }

  const payload = JSON.stringify({
    title,
    body,
    url: options.url ?? '/',
    tag: options.tag ?? 'racha-daily',
  })

  let sent = 0

  for (const row of subscriptions) {
    const subscription: PushSubscription = {
      endpoint: row.endpoint,
      keys: {
        p256dh: row.p256dh,
        auth: row.auth,
      },
    }

    try {
      const result = await sendNotification(subscription, payload, {
        vapidDetails: {
          subject: 'https://racha-fit.netlify.app',
          publicKey: vapidPublicKey,
          privateKey: vapidPrivateKey,
        },
        TTL: 3600,
        urgency: 'normal',
      })

      console.log('Push enviado:', userId, result.statusCode)
      sent += 1
    } catch (error) {
      console.error('Error enviando push:', row.endpoint.slice(0, 60), error)

      const statusCode =
        typeof error === 'object' && error !== null && 'statusCode' in error
          ? Number((error as { statusCode: unknown }).statusCode)
          : null

      // Endpoint muerto: lo limpiamos.
      if (statusCode === 404 || statusCode === 410) {
        await supabase.from('push_subscriptions').delete().eq('id', row.id)
      }
    }
  }

  return { sent, total: subscriptions.length }
}

/*
 * ========================================
 * MODO PAUSA
 * ========================================
 *
 * Si la tabla todavía no existe (falta la
 * migración), se toma como "no está en
 * pausa".
 */

async function isPaused(userId: string, date: string) {
  const { data, error } = await supabase
    .from('user_pauses')
    .select('id')
    .eq('user_id', userId)
    .lte('starts_on', date)
    .gte('ends_on', date)
    .limit(1)

  if (error) return false

  return (data?.length ?? 0) > 0
}

/*
 * ========================================
 * RECORDATORIOS PROGRAMADOS
 * ========================================
 */

async function processUser(preference: NotificationPreference) {
  let local

  try {
    local = getLocalDateTime(preference.timezone)
  } catch {
    console.error('Timezone inválido:', preference.user_id, preference.timezone)
    return { sent: 0, skipped: true }
  }

  const firstTime = timeToMinutes(preference.first_notification_time)
  const secondTime = timeToMinutes(preference.second_notification_time)

  let slot: 1 | 2 | null = null

  if (isInsideWindow(local.minutes, firstTime)) slot = 1
  if (isInsideWindow(local.minutes, secondTime)) slot = 2

  if (!slot) {
    return { sent: 0, skipped: true }
  }

  // En pausa (vacaciones o lesión): sin recordatorios.
  if (await isPaused(preference.user_id, local.date)) {
    return { sent: 0, skipped: true }
  }

  // Deduplicación: ¿ya se mandó este slot hoy?
  const { data: existingLog, error: existingLogError } = await supabase
    .from('notification_log')
    .select('id')
    .eq('user_id', preference.user_id)
    .eq('notification_date', local.date)
    .eq('notification_slot', slot)
    .maybeSingle()

  if (existingLogError) throw existingLogError

  if (existingLog) {
    return { sent: 0, skipped: true }
  }

  const message =
    slot === 1
      ? await buildSocialMessage(preference.user_id, local.date)
      : await buildClosingMessage(preference.user_id, local.date)

  // Ya cargó hoy: el aviso de racha en peligro no hace falta.
  if (!message) {
    return { sent: 0, skipped: true }
  }

  // Primero reclamamos el slot (evita mandar dos veces si dos
  // ejecuciones se pisan).
  const { data: createdLog, error: logError } = await supabase
    .from('notification_log')
    .insert({
      user_id: preference.user_id,
      notification_date: local.date,
      notification_slot: slot,
      title: message.title,
      body: message.body,
    })
    .select('id')
    .single()

  if (logError) {
    if (logError.code === '23505') {
      return { sent: 0, skipped: true }
    }

    throw logError
  }

  const result = await sendPushes(
    preference.user_id,
    message.title,
    message.body,
  )

  // Ningún dispositivo lo recibió: liberamos el slot para reintentar.
  if (result.sent === 0) {
    await supabase.from('notification_log').delete().eq('id', createdLog.id)
  }

  console.log(
    `Usuario ${preference.user_id} | slot ${slot} | ${result.sent}/${result.total}`,
  )

  return { sent: result.sent, skipped: false }
}

/*
 * ========================================
 * AVISOS DEL GRUPO (push_outbox)
 * ========================================
 */

function kindEnabled(
  preference: NotificationPreference | undefined,
  kind: OutboxRow['kind'],
) {
  if (!preference) return true

  if (kind === 'group_activity') return preference.notify_group_activity !== false
  if (kind === 'joined') return preference.notify_joined !== false

  return preference.notify_social !== false
}

/* "Sofi", "Sofi y Tomi", "Sofi, Tomi y 2 más" */
function joinNames(names: string[]) {
  const unique = [...new Set(names)]

  if (unique.length === 1) return unique[0]
  if (unique.length === 2) return `${unique[0]} y ${unique[1]}`

  return `${unique[0]}, ${unique[1]} y ${unique.length - 2} más`
}

async function markRows(ids: number[], status: string) {
  if (ids.length === 0) return

  await supabase
    .from('push_outbox')
    .update({ status, processed_at: new Date().toISOString() })
    .in('id', ids)
}

/* Vuelven a la bandeja (se mandan en otra vuelta, p. ej. a la mañana). */
async function releaseRows(ids: number[]) {
  if (ids.length === 0) return

  await supabase
    .from('push_outbox')
    .update({ status: null, processed_at: null })
    .in('id', ids)
}

async function processOutbox(preferencesByUser: Map<string, NotificationPreference>) {
  const now = new Date()
  const nowIso = now.toISOString()

  /*
   * Reclamamos todo lo pendiente en una sola
   * operación: si dos ejecuciones se pisan, cada
   * aviso lo toma una sola.
   */
  const { data, error } = await supabase
    .from('push_outbox')
    .update({ status: 'processing', processed_at: nowIso })
    .is('processed_at', null)
    .lte('created_at', nowIso)
    .select('id, recipient_user_id, kind, actor_name, title, body, url, created_at')

  if (error) {
    // La tabla todavía no existe (falta correr la migración): seguimos.
    if (error.code === '42P01' || error.code === 'PGRST205') {
      return { sent: 0, claimed: 0 }
    }

    throw error
  }

  const rows = (data ?? []) as OutboxRow[]

  if (rows.length === 0) {
    return { sent: 0, claimed: 0 }
  }

  const byRecipient = new Map<string, OutboxRow[]>()

  for (const row of rows) {
    const list = byRecipient.get(row.recipient_user_id) ?? []
    list.push(row)
    byRecipient.set(row.recipient_user_id, list)
  }

  let sent = 0

  for (const [userId, list] of byRecipient) {
    try {
      const preference = preferencesByUser.get(userId)
      const local = safeLocal(preference?.timezone, now)
      const quiet = isQuietTime(local.minutes)

      const off: number[] = []
      const expired: number[] = []
      const later: number[] = []
      const groupActivity: OutboxRow[] = []
      const individual: OutboxRow[] = []

      for (const row of list) {
        const age = now.getTime() - new Date(row.created_at).getTime()

        if (!kindEnabled(preference, row.kind)) {
          off.push(row.id)
        } else if (row.kind === 'group_activity') {
          if (age > GROUP_ACTIVITY_MAX_AGE_MS || quiet) {
            expired.push(row.id)
          } else {
            groupActivity.push(row)
          }
        } else if (age > OTHER_MAX_AGE_MS) {
          expired.push(row.id)
        } else if (quiet) {
          later.push(row.id)
        } else {
          individual.push(row)
        }
      }

      await markRows(off, 'off')
      await markRows(expired, 'expired')
      await releaseRows(later)

      /*
       * "Alguien se movió": tope diario y
       * todos los pendientes en un solo aviso.
       */
      if (groupActivity.length > 0) {
        const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()

        const { data: recent } = await supabase
          .from('push_outbox')
          .select('processed_at')
          .eq('recipient_user_id', userId)
          .eq('kind', 'group_activity')
          .eq('status', 'sent')
          .gte('processed_at', dayAgo)

        const sentToday = (recent ?? []).filter(
          (r) =>
            r.processed_at &&
            safeLocal(preference?.timezone, new Date(r.processed_at)).date === local.date,
        ).length

        const ids = groupActivity.map((r) => r.id)

        if (sentToday >= GROUP_ACTIVITY_DAILY_MAX) {
          await markRows(ids, 'capped')
        } else {
          const first = groupActivity[0]
          const names = groupActivity.map((r) => r.actor_name ?? 'Alguien')
          const body =
            new Set(names).size > 1
              ? `${joinNames(names)} se movieron 🔥 ¿Y vos?`
              : groupActivity.length > 1
                ? `${names[0]} sumó ${groupActivity.length} actividades 🔥 ¿Y vos?`
                : first.body

          const result = await sendPushes(userId, first.title, body, {
            url: '/',
            tag: 'racha-group-activity',
          })

          sent += result.sent
          await markRows(ids, result.sent > 0 ? 'sent' : 'no_device')
        }
      }

      /* Reacciones, comentarios, empujoncitos y "se sumó": uno por uno. */
      for (const row of individual) {
        const result = await sendPushes(userId, row.title, row.body, {
          url: row.url,
          tag: `racha-${row.kind}-${row.id}`,
        })

        sent += result.sent
        await markRows([row.id], result.sent > 0 ? 'sent' : 'no_device')
      }
    } catch (error) {
      console.error('Error con avisos del grupo:', userId, error)
      await releaseRows(list.map((r) => r.id))
    }
  }

  return { sent, claimed: rows.length }
}

/*
 * ========================================
 * EDGE FUNCTION
 * ========================================
 */

async function loadPreferences() {
  const withToggles = await supabase
    .from('notification_preferences')
    .select(
      'user_id, enabled, first_notification_time, second_notification_time, timezone, notify_group_activity, notify_social, notify_joined',
    )

  // Si todavía no se corrió la migración, sin los interruptores.
  if (withToggles.error) {
    const basic = await supabase
      .from('notification_preferences')
      .select('user_id, enabled, first_notification_time, second_notification_time, timezone')

    if (basic.error) throw basic.error

    return (basic.data ?? []) as NotificationPreference[]
  }

  return (withToggles.data ?? []) as NotificationPreference[]
}

Deno.serve(async () => {
  try {
    if (!serviceRoleKey || !vapidPublicKey || !vapidPrivateKey) {
      throw new Error('Faltan variables de entorno.')
    }

    const preferences = await loadPreferences()

    const preferencesByUser = new Map(
      preferences.map((p) => [p.user_id, p]),
    )

    let notificationsSent = 0
    let usersProcessed = 0

    // 1 y 2: recordatorios (solo quien los tiene prendidos).
    for (const preference of preferences.filter((p) => p.enabled)) {
      try {
        const result = await processUser(preference)

        notificationsSent += result.sent

        if (!result.skipped) usersProcessed += 1
      } catch (error) {
        // Un usuario con error no rompe al resto.
        console.error('Error procesando usuario:', preference.user_id, error)
      }
    }

    // 3: avisos del grupo.
    let outbox = { sent: 0, claimed: 0 }

    try {
      outbox = await processOutbox(preferencesByUser)
    } catch (error) {
      console.error('Error con la bandeja de avisos:', error)
    }

    return Response.json({
      success: true,
      enabledUsers: preferences.filter((p) => p.enabled).length,
      usersProcessed,
      notificationsSent,
      groupNoticesClaimed: outbox.claimed,
      groupNoticesSent: outbox.sent,
    })
  } catch (error) {
    console.error('Error general:', error)

    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 },
    )
  }
})
