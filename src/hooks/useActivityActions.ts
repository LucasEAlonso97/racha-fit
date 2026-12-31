import type {
  Dispatch,
  SetStateAction,
} from 'react'

import {
  deleteActivityPhoto,
  uploadActivityPhoto,
} from '../lib/activityPhotos'

import {
  addActivity,
  findActivityById,
  getUserDayActivities,
  removeActivity,
  replaceActivity,
  setActivityReactions,
  updateActivityById,
  upsertActivity,
} from '../lib/activityState'

import {
  showToast,
} from '../lib/feedback'

import {
  isCustomSportSupported,
  isMoodSupported,
} from '../lib/groupData'

import {
  getActivityEmoji,
  isBuiltInType,
} from '../data/activities'

import {
  celebrate,
  tapFeedback,
} from '../lib/celebrate'

import {
  enqueueActivity,
  isNetworkError,
  isPendingId,
  removeQueuedActivity,
  updateQueuedActivity,
} from '../lib/offlineQueue'

import {
  cancelCommit,
  scheduleCommit,
  UNDO_MS,
} from '../lib/undoableDelete'

import {
  supabase,
} from '../lib/supabase'

import type {
  ActivitiesByDate,
  Activity,
  ActivityComment,
  ActivityReaction,
  Group,
  PhotoChange,
  ReactionEmoji,
} from '../types'

const MAX_COMMENT_LENGTH = 280

type Options = {
  activeGroup: Group | null
  currentUserId: string
  todayKey: string
  activities: ActivitiesByDate
  setActivities: Dispatch<
    SetStateAction<ActivitiesByDate>
  >
  refreshWildcards: () => Promise<unknown>
}

/*
 * Traduce los errores de la base al crear
 * una actividad a un mensaje para el usuario.
 */
/*
 * mood + note, solo si la base ya tiene
 * esas columnas (migración "cómo te
 * sentiste").
 */
export function moodPayload(
  activity: Pick<
    Activity,
    'mood' | 'note'
  >,
) {
  if (!isMoodSupported()) {
    return {}
  }

  const note =
    activity.note?.trim().slice(0, 140) ||
    null

  return {
    mood: activity.mood ?? null,
    note,
  }
}

/*
 * Tipo de deporte para la base: los propios
 * van como 'Otra' + custom_name /
 * custom_emoji (migración "deportes
 * propios").
 */
export function sportPayload(
  activity: Pick<Activity, 'type'>,
) {
  const custom = isCustomSportSupported()

  if (isBuiltInType(activity.type)) {
    return {
      type: activity.type,
      ...(custom
        ? {
            custom_name: null,
            custom_emoji: null,
          }
        : {}),
    }
  }

  if (!custom) {
    return {
      type: 'Otra',
    }
  }

  return {
    type: 'Otra',
    custom_name: activity.type
      .trim()
      .slice(0, 30),
    custom_emoji: getActivityEmoji(
      activity.type,
    ),
  }
}

import { submitFeedback } from '../lib/admin'

export function getCreateActivityErrorMessage(
  message: string | undefined,
) {
  const errorMessage =
    (message ?? '').toLowerCase()

  if (
    errorMessage.includes('no_wildcards')
  ) {
    return 'Ese día ya pasó y no te quedan comodines para recuperarlo.'
  }

  if (
    errorMessage.includes(
      'últimos 7 días',
    ) ||
    errorMessage.includes(
      'ultimos 7 dias',
    )
  ) {
    return 'Solo podés recuperar días de la última semana.'
  }

  if (errorMessage.includes('futura')) {
    return 'No se pueden cargar actividades de días que todavía no llegaron.'
  }

  if (
    errorMessage.includes('row-level security') ||
    errorMessage.includes('permission denied')
  ) {
    return 'No pudimos guardarla en este grupo. Revisá que sigas siendo parte.'
  }

  return 'No pudimos guardar la actividad. Probá de nuevo en un rato.'
}

/*
 * ¿Es un error que no sabemos explicar?
 * Ahí ofrecemos "Avisarnos", que manda el
 * detalle técnico por el buzón de
 * sugerencias.
 */
function isUnexpectedError(message: string | undefined) {
  return getCreateActivityErrorMessage(message).startsWith(
    'No pudimos guardar la actividad.',
  )
}

function reportError(
  context: string,
  error: { code?: string; message?: string; details?: string } | null,
) {
  const detail = [
    context,
    error?.code && `código ${error.code}`,
    error?.message,
    error?.details,
  ]
    .filter(Boolean)
    .join(' · ')

  return {
    label: 'Avisarnos',
    onClick: () => {
      void submitFeedback('problem', `[Automático] ${detail}`.slice(0, 1000)).then(
        (problem) =>
          showToast(
            problem ?? '¡Gracias! Ya nos llegó y lo vamos a revisar.',
            problem ? 'error' : 'success',
          ),
      )
    },
  }
}

/*
 * ========================================
 * ACCIONES SOBRE ACTIVIDADES Y REACCIONES
 * ========================================
 *
 * Cada acción devuelve true si salió bien,
 * para que quien la llama sepa si cerrar
 * el modal.
 */

export function useActivityActions({
  activeGroup,
  currentUserId,
  todayKey,
  activities,
  setActivities,
  refreshWildcards,
}: Options) {
  /*
   * FOTO
   *
   * Sube la foto nueva (si hay) y devuelve
   * la URL final, o undefined si falló.
   */

  const resolvePhotoUrl = async (
    photo: PhotoChange,
    currentUrl: string | null,
  ) => {
    if (photo.kind === 'keep') {
      return currentUrl
    }

    if (photo.kind === 'remove') {
      return null
    }

    const url =
      await uploadActivityPhoto(
        photo.file,
        activeGroup!.id,
        currentUserId,
      )

    if (!url) {
      showToast(
        'No pudimos subir la foto.',
      )

      return undefined
    }

    return url
  }

  /*
   * EDITAR
   */

  const updateActivity = async (
    dateKey: string,
    activityId: string,
    activity: Activity,
    photo: PhotoChange = {
      kind: 'keep',
    },
  ) => {
    if (!activeGroup) {
      return false
    }

    /*
     * Todavía sin enviar: se cambia en el
     * celu y se manda así cuando vuelva
     * la señal.
     */
    if (isPendingId(activityId)) {
      updateQueuedActivity(activityId, {
        type: activity.type,
        duration: activity.duration,
        mood: activity.mood ?? null,
        note:
          activity.note?.trim() || null,
      })

      setActivities((currentActivities) =>
        updateActivityById(
          currentActivities,
          activityId,
          (current) => ({
            ...current,
            type: activity.type,
            duration: activity.duration,
            mood: activity.mood ?? null,
            note:
              activity.note?.trim() || null,
          }),
        ),
      )

      if (photo.kind !== 'keep') {
        showToast(
          'La foto se puede cambiar cuando la actividad se envíe.',
          'info',
        )
      }

      return true
    }

    const previousPhotoUrl =
      getUserDayActivities(
        activities,
        dateKey,
        currentUserId,
      ).find(
        (current) =>
          current.id === activityId,
      )?.photo_url ?? null

    const photoUrl =
      await resolvePhotoUrl(
        photo,
        previousPhotoUrl,
      )

    if (photoUrl === undefined) {
      return false
    }

    /*
     * photo_url solo se manda si cambió,
     * así editar sin tocar la foto anda
     * aunque la migración no esté.
     */
    const { data, error } =
      await supabase
        .from('activities')
        .update({
          ...sportPayload(activity),
          duration: activity.duration,
          ...moodPayload(activity),
          ...(photo.kind === 'keep'
            ? {}
            : {
                photo_url: photoUrl,
              }),
        })
        .eq('id', activityId)
        .eq('user_id', currentUserId)
        .eq('group_id', activeGroup.id)
        .select(
          'id, type, duration, recovered_with_wildcard',
        )
        .single()

    if (error || !data) {
      console.error(
        'Error editando actividad:',
        error,
      )

      if (photo.kind === 'replace') {
        void deleteActivityPhoto(photoUrl)
      }

      showToast(
        'No pudimos editar la actividad.',
      )

      return false
    }

    setActivities((currentActivities) =>
      replaceActivity(
        currentActivities,
        dateKey,
        currentUserId,
        activityId,
        {
          id: data.id,
          type: activity.type,
          duration: data.duration,
          recovered_with_wildcard:
            data.recovered_with_wildcard,
          photo_url: photoUrl,
          ...moodPayload(activity),
        },
      ),
    )

    if (
      photo.kind !== 'keep' &&
      previousPhotoUrl
    ) {
      void deleteActivityPhoto(
        previousPhotoUrl,
      )
    }

    return true
  }

  /*
   * NUEVA
   *
   * Si la fecha es pasada, la base consume
   * un comodín: refrescamos el saldo.
   */

  const createActivity = async (
    dateKey: string,
    activity: Activity,
    photo: PhotoChange = {
      kind: 'keep',
    },
    extraGroupIds: string[] = [],
  ) => {
    if (!activeGroup) {
      return false
    }

    if (!navigator.onLine) {
      return queueActivity(
        dateKey,
        activity,
        photo.kind === 'replace',
      )
    }

    const photoUrl =
      await resolvePhotoUrl(photo, null)

    if (photoUrl === undefined) {
      return false
    }

    const { data, error } =
      await supabase
        .from('activities')
        .insert({
          user_id: currentUserId,
          group_id: activeGroup.id,
          activity_date: dateKey,
          ...sportPayload(activity),
          duration: activity.duration,
          ...moodPayload(activity),
          ...(photoUrl
            ? {
                photo_url: photoUrl,
              }
            : {}),
        })
        .select(
          'id, type, duration, recovered_with_wildcard',
        )
        .single()

    if (error || !data) {
      console.error(
        'Error guardando actividad:',
        error,
      )

      void deleteActivityPhoto(photoUrl)

      if (isNetworkError(error)) {
        return queueActivity(
          dateKey,
          activity,
          Boolean(photoUrl),
        )
      }

      showToast(
        getCreateActivityErrorMessage(
          error?.message,
        ),
        'error',
        isUnexpectedError(error?.message)
          ? {
              action: reportError('Cargar actividad', error),
              durationMs: 9000,
            }
          : {},
      )

      return false
    }

    const newActivity: Activity = {
      id: data.id,
      type: activity.type,
      duration: data.duration,
      recovered_with_wildcard:
        data.recovered_with_wildcard,
      reactions: [],
      photo_url: photoUrl,
      comments: [],
      ...moodPayload(activity),
    }

    setActivities((currentActivities) =>
      addActivity(
        currentActivities,
        dateKey,
        currentUserId,
        newActivity,
      ),
    )

    if (dateKey === todayKey) {
      celebrate()
    } else {
      // Otro día: sin festejo, pero que se sienta.
      tapFeedback()
    }

    // Para ofrecer los avisos justo después (NotificationPrompt).
    window.dispatchEvent(new Event('racha:activity-saved'))

    /*
     * También en otros grupos (solo hoy: un
     * día pasado gastaría un comodín por
     * grupo). Es una copia por grupo; la
     * foto se comparte.
     */
    if (
      dateKey === todayKey &&
      extraGroupIds.length > 0
    ) {
      void copyToOtherGroups(
        dateKey,
        activity,
        photoUrl,
        extraGroupIds,
      )
    }

    if (dateKey < todayKey) {
      await refreshWildcards()
    }

    return true
  }

  const copyToOtherGroups = async (
    dateKey: string,
    activity: Activity,
    photoUrl: string | null,
    groupIds: string[],
  ) => {
    const results = await Promise.all(
      groupIds.map((groupId) =>
        supabase.from('activities').insert({
          user_id: currentUserId,
          group_id: groupId,
          activity_date: dateKey,
          ...sportPayload(activity),
          duration: activity.duration,
          ...moodPayload(activity),
          ...(photoUrl
            ? {
                photo_url: photoUrl,
              }
            : {}),
        }),
      ),
    )

    const failed = results.filter(
      (result) => result.error,
    )

    failed.forEach((result) =>
      console.error(
        'Error copiando actividad a otro grupo:',
        result.error,
      ),
    )

    const done =
      results.length - failed.length

    if (failed.length > 0) {
      showToast(
        done > 0
          ? `Se cargó en ${done} de ${results.length} grupos más. Probá cargarla en los otros desde ese grupo.`
          : 'No se pudo cargar en los otros grupos.',
      )
    } else {
      showToast(
        done === 1
          ? 'También se cargó en el otro grupo.'
          : `También se cargó en ${done} grupos más.`,
        'success',
      )
    }
  }

  /*
   * SIN SEÑAL
   *
   * Solo para el día de hoy: recuperar un
   * día pasado usa un comodín y eso lo
   * tiene que confirmar la base.
   */

  const queueActivity = (
    dateKey: string,
    activity: Activity,
    droppedPhoto: boolean,
  ) => {
    if (!activeGroup) {
      return false
    }

    if (dateKey !== todayKey) {
      showToast(
        'Sin conexión. Para recuperar un día con comodín necesitás internet.',
      )

      return false
    }

    const queued = enqueueActivity({
      userId: currentUserId,
      groupId: activeGroup.id,
      dateKey,
      type: activity.type,
      duration: activity.duration,
      mood: activity.mood ?? null,
      note:
        activity.note?.trim() || null,
    })

    setActivities((currentActivities) =>
      addActivity(
        currentActivities,
        dateKey,
        currentUserId,
        {
          id: queued.pendingId,
          type: activity.type,
          duration: activity.duration,
          reactions: [],
          comments: [],
          photo_url: null,
          pending: true,
          mood: queued.mood,
          note: queued.note,
        },
      ),
    )

    showToast(
      droppedPhoto
        ? 'Sin señal: guardamos tu actividad (sin la foto) y se envía sola cuando vuelva internet.'
        : 'Sin señal: guardamos tu actividad y se envía sola cuando vuelva internet.',
      'info',
      {
        durationMs: 5000,
      },
    )

    celebrate()

    return true
  }

  /*
   * ELIMINAR
   */

  const deleteActivity = async (
    dateKey: string,
    activityId: string,
  ) => {
    if (!activeGroup) {
      return false
    }

    const target =
      findActivityById(
        activities,
        activityId,
      )

    if (!target) {
      return false
    }

    const hide = () =>
      setActivities((currentActivities) =>
        removeActivity(
          currentActivities,
          dateKey,
          currentUserId,
          activityId,
        ),
      )

    const restore = () =>
      setActivities((currentActivities) =>
        upsertActivity(
          currentActivities,
          dateKey,
          currentUserId,
          target,
        ),
      )

    /*
     * Sin enviar todavía: solo se saca de
     * la cola del celu.
     */
    if (isPendingId(activityId)) {
      removeQueuedActivity(activityId)
      hide()

      return true
    }

    const groupId = activeGroup.id

    hide()

    const commitKey = `activity:${activityId}`

    scheduleCommit(commitKey, async () => {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', activityId)
        .eq('user_id', currentUserId)
        .eq('group_id', groupId)

      if (error) {
        console.error(
          'Error eliminando actividad:',
          error,
        )

        restore()

        showToast(
          'No pudimos eliminar la actividad.',
        )

        return
      }

      void deleteActivityPhoto(
        target.photo_url,
      )
    })

    showToast(
      'Actividad eliminada',
      'info',
      {
        durationMs: UNDO_MS,
        action: {
          label: 'Deshacer',
          onClick: () => {
            if (cancelCommit(commitKey)) {
              restore()
            }
          },
        },
      },
    )

    return true
  }

  /*
   * COMENTAR
   */

  const addComment = async (
    activityId: string,
    body: string,
  ) => {
    if (isPendingId(activityId)) {
      showToast(
        'Esperá a que la actividad se envíe para comentar.',
        'info',
      )

      return false
    }

    const text = body.trim()

    if (
      !text ||
      text.length > MAX_COMMENT_LENGTH
    ) {
      return false
    }

    const { data, error } = await supabase
      .from('activity_comments')
      .insert({
        activity_id: activityId,
        user_id: currentUserId,
        body: text,
      })
      .select(
        'id, user_id, body, created_at',
      )
      .single()

    if (error || !data) {
      console.error(
        'Error guardando comentario:',
        error,
      )

      showToast(
        'No pudimos guardar el comentario.',
      )

      return false
    }

    const comment =
      data as ActivityComment

    setActivities((currentActivities) =>
      updateActivityById(
        currentActivities,
        activityId,
        (activity) => ({
          ...activity,
          comments: [
            ...(activity.comments ?? []),
            comment,
          ],
        }),
      ),
    )

    return true
  }

  const deleteComment = async (
    activityId: string,
    commentId: string,
  ) => {
    const comment = findActivityById(
      activities,
      activityId,
    )?.comments?.find(
      (current) =>
        current.id === commentId,
    )

    if (!comment) {
      return
    }

    const setComments = (
      change: (
        comments: ActivityComment[],
      ) => ActivityComment[],
    ) =>
      setActivities((currentActivities) =>
        updateActivityById(
          currentActivities,
          activityId,
          (activity) => ({
            ...activity,
            comments: change(
              activity.comments ?? [],
            ),
          }),
        ),
      )

    const hide = () =>
      setComments((comments) =>
        comments.filter(
          (current) =>
            current.id !== commentId,
        ),
      )

    const restore = () =>
      setComments((comments) =>
        [
          ...comments.filter(
            (current) =>
              current.id !== commentId,
          ),
          comment,
        ].sort((a, b) =>
          a.created_at.localeCompare(
            b.created_at,
          ),
        ),
      )

    hide()

    const commitKey = `comment:${commentId}`

    scheduleCommit(commitKey, async () => {
      const { error } = await supabase
        .from('activity_comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', currentUserId)

      if (error) {
        console.error(
          'Error borrando comentario:',
          error,
        )

        restore()

        showToast(
          'No pudimos borrar el comentario.',
        )
      }
    })

    showToast(
      'Comentario borrado',
      'info',
      {
        durationMs: UNDO_MS,
        action: {
          label: 'Deshacer',
          onClick: () => {
            if (cancelCommit(commitKey)) {
              restore()
            }
          },
        },
      },
    )
  }

  /*
   * REACCIONAR
   *
   * Tocar la misma reacción la quita;
   * otra distinta la reemplaza.
   */

  const reactToActivity = async (
    activityId: string,
    emoji: ReactionEmoji,
  ) => {
    if (isPendingId(activityId)) {
      showToast(
        'Esperá a que la actividad se envíe para reaccionar.',
        'info',
      )

      return
    }

    const targetActivity =
      findActivityById(
        activities,
        activityId,
      )

    if (!targetActivity) {
      return
    }

    tapFeedback()

    const currentReactions =
      targetActivity.reactions ?? []

    const othersReactions =
      currentReactions.filter(
        (reaction) =>
          reaction.user_id !==
          currentUserId,
      )

    const myReaction =
      currentReactions.find(
        (reaction) =>
          reaction.user_id ===
          currentUserId,
      )

    const applyReactions = (
      reactions: ActivityReaction[],
    ) => {
      setActivities((currentActivities) =>
        setActivityReactions(
          currentActivities,
          activityId,
          reactions,
        ),
      )
    }

    /*
     * MISMA REACCIÓN: QUITAR
     */

    if (myReaction?.emoji === emoji) {
      const { error } = await supabase
        .from('activity_reactions')
        .delete()
        .eq('activity_id', activityId)
        .eq('user_id', currentUserId)

      if (error) {
        console.error(
          'Error eliminando reacción:',
          error,
        )

        showToast(
          'No pudimos sacar la reacción.',
        )

        return
      }

      applyReactions(othersReactions)

      return
    }

    /*
     * NUEVA / CAMBIO
     */

    const { data, error } = await supabase
      .from('activity_reactions')
      .upsert(
        {
          activity_id: activityId,
          user_id: currentUserId,
          emoji,
        },
        {
          onConflict:
            'activity_id,user_id',
        },
      )
      .select('user_id, emoji')
      .single()

    if (error || !data) {
      console.error(
        'Error guardando reacción:',
        error,
      )

      showToast(
        'No pudimos guardar la reacción.',
      )

      return
    }

    applyReactions([
      ...othersReactions,
      {
        user_id: data.user_id,
        emoji: data.emoji as ReactionEmoji,
      },
    ])
  }

  return {
    createActivity,
    updateActivity,
    deleteActivity,
    reactToActivity,
    addComment,
    deleteComment,
  }
}
