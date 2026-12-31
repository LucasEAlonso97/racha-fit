import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useSwipeTabs } from '../hooks/useSwipeTabs'
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Images,
  LoaderCircle,
} from 'lucide-react'

import ActivityPhoto from '../components/ActivityPhoto'
import GroupStreakCard from '../components/GroupStreakCard'
import Nickname from '../components/Nickname'
import ReactionBar from '../components/ReactionBar'
import UserAvatar from '../components/UserAvatar'
import WrappedBanner from '../components/WrappedBanner'
import StreakDangerBanner from '../components/StreakDangerBanner'
import InstallBanner from '../components/InstallBanner'
import ShowMoreButton from '../components/ShowMoreButton'
import SegmentedTabs from '../components/SegmentedTabs'
import GroupPetCard from '../components/pets/GroupPetCard'
import { useRememberedState } from '../hooks/useRememberedState'
import YearlyGoalPrompt from '../components/YearlyGoalPrompt'
import { usePauses } from '../lib/pauses'
import {
  formatPauseDate,
  getActivePause,
  PAUSE_EMOJI,
} from '../lib/pauseRegistry'

import {
  getStreakDanger,
  isDangerDismissedToday,
} from '../utils/streakDanger'

import {
  isWrappedSeason,
} from '../utils/wrapped'
import PendingBadge from '../components/PendingBadge'
import ActivityMoodNote from '../components/ActivityMoodNote'

import {
  openGroupGallery,
  openMemberProfile,
} from '../lib/socialPanels'

import {
  getActivityEmoji,
} from '../data/activities'

import type {
  SocialNotification,
} from '../hooks/useSocialNotifications'

import {
  getWeekActivityCount,
} from '../utils/activityStats'

import {
  formatDateKey,
  monthNames,
  weekDayNames,
} from '../utils/date'

import type {
  ActivitiesByDate,
  ReactionEmoji,
  User,
} from '../types'


// Pestañas por las que se puede deslizar.
const HOME_SWIPE_TABS = ['week', 'feed'] as const

type Props = {
  // Editar o borrar una actividad propia.
  onEditActivity?: (dateKey: string, activityId: string) => void
  // Ir a Perfil (por ejemplo, a escribir el propósito).
  onOpenProfile?: () => void
  groupId: string

  wildcardBalance: number | null

  activities:
    ActivitiesByDate

  users:
    User[]

  currentUserId:
    string

  today:
    Date

  onSelectDate: (
    dateKey: string,
  ) => void

  onAddActivity:
    () => void

  onReactActivity: (
    activityId: string,
    emoji: ReactionEmoji,
  ) => void | Promise<void>

  socialNotifications:
    SocialNotification[]

  socialUnreadCount:
    number

  socialNotificationsLoading:
    boolean

  onMarkSocialNotificationsRead:
    () => void | Promise<void>
}

/*
 * Movimientos que se ven antes de
 * "Ver más".
 */
const FEED_COLLAPSED = 1

type HomeTab =
  | 'week'
  | 'feed'
  | 'news'

function Home({
  onEditActivity,
  onOpenProfile,
  groupId,
  wildcardBalance,
  activities,
  users,
  currentUserId,
  today,
  onSelectDate,
  onAddActivity,
  onReactActivity,
  socialNotifications,
  socialUnreadCount,
  socialNotificationsLoading,
  onMarkSocialNotificationsRead,
}: Props) {
  /*
   * ========================================
   * NOVEDADES
   * ========================================
   */

  const [
    notificationsOpen,
    setNotificationsOpen,
  ] =
    useState(
      false,
    )

  /*
   * ========================================
   * FECHA
   * ========================================
   */

  const todayKey =
    formatDateKey(
      today,
    )

  /*
   * ========================================
   * USUARIO ACTUAL
   * ========================================
   */

  const currentUser =
    users.find(
      (
        user,
      ) =>
        user.id ===
        currentUserId,
    )

  /*
   * ¿Qué aviso mostrar arriba? Solo uno.
   * Se revisa cada minuto (la racha en
   * peligro arranca a las 18).
   */
  const [noticeNow, setNoticeNow] =
    useState(() => new Date())

  const [noticeTick, setNoticeTick] =
    useState(0)

  /*
   * Listas plegadas de entrada (para que el
   * inicio no sea tan largo).
   */
  /*
   * Pestaña elegida en el inicio. Cada
   * sección vive en su pestaña, abierta.
   */
  // Movimientos: cuál está desplegado.
  // Recién llegado: su racha arranca el lunes.
  const myEligibleFrom = users.find(
    (user) => user.id === currentUserId,
  )?.streakEligibleFrom
  const joinedThisWeek = Boolean(
    myEligibleFrom &&
      myEligibleFrom > formatDateKey(today),
  )

  // Modo pausa (vacaciones o lesión).
  const pauses = usePauses()
  const myPause = getActivePause(
    pauses,
    currentUserId,
    formatDateKey(today),
  )

  const [openFeedKey, setOpenFeedKey] =
    useState<string | null>(null)

  const [homeTab, setHomeTab] =
    // Novedades (la campanita) no se recuerda.
    useRememberedState<HomeTab>('home', 'week', [
      'week',
      'feed',
    ])

  const swipe = useSwipeTabs(HOME_SWIPE_TABS, homeTab, changeHomeTab)

  function changeHomeTab(tab: HomeTab) {
    setHomeTab(tab)
    setNotificationsOpen(tab === 'news')
  }

  const [feedLimit, setFeedLimit] =
    useState(FEED_COLLAPSED)

  useEffect(() => {
    const timer = window.setInterval(
      () => setNoticeNow(new Date()),
      60_000,
    )

    return () => {
      window.clearInterval(timer)
    }
  }, [])

  const notice = useMemo(() => {
    if (
      currentUser &&
      !isDangerDismissedToday(noticeNow) &&
      getStreakDanger(
        activities,
        currentUser,
        noticeNow,
      )
    ) {
      return 'danger' as const
    }

    if (isWrappedSeason(noticeNow)) {
      return 'wrapped' as const
    }

    return 'install' as const
    // noticeTick: se recalcula al tocar
    // "Más tarde".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activities,
    currentUser,
    noticeNow,
    noticeTick,
  ])

  if (
    !currentUser
  ) {
    return null
  }

  /*
   * ========================================
   * META PERSONAL
   * ========================================
   */

  const weeklyGoal =
    currentUser.weeklyGoal ??
    4

  const weekActivityCount =
    getWeekActivityCount(
      activities,
      currentUserId,
      today,
    )

  const goalReached =
    weekActivityCount >= weeklyGoal

  const weeklyProgress =
    Math.min(
      (
        weekActivityCount /
        weeklyGoal
      ) *
        100,
      100,
    )

  const weeklyRemaining =
    Math.max(
      weeklyGoal -
        weekActivityCount,
      0,
    )

  /*
   * ========================================
   * ACTIVIDAD RECIENTE
   * ========================================
   */

  const recentActivities =
    Object.entries(
      activities,
    )
      .flatMap(
        ([
          dateKey,
          day,
        ]) =>
          users.flatMap(
            (
              user,
            ) =>
              (
                day[
                  user.id
                ] ?? []
              ).map(
                (
                  activity,
                  index,
                ) => ({
                  activity,
                  user,
                  dateKey,
                  index,
                }),
              ),
          ),
      )
      .filter(
        (
          item,
        ) =>
          item.dateKey <=
          todayKey,
      )
      .sort(
        (
          a,
          b,
        ) => {
          const dateComparison =
            b.dateKey.localeCompare(
              a.dateKey,
            )

          if (
            dateComparison !==
            0
          ) {
            return dateComparison
          }

          return (
            b.index -
            a.index
          )
        },
      )
      .slice(
        0,
        5,
      )

  /*
   * ========================================
   * LABEL DE FECHA
   * ========================================
   */

  const getDateLabel = (
    dateKey: string,
  ) => {
    if (
      dateKey ===
      todayKey
    ) {
      return 'Hoy'
    }

    const activityDate =
      new Date(
        `${dateKey}T12:00:00`,
      )

    const todayDate =
      new Date(
        `${todayKey}T12:00:00`,
      )

    const difference =
      Math.round(
        (
          todayDate.getTime() -
          activityDate.getTime()
        ) /
          86400000,
      )

    if (
      difference ===
      1
    ) {
      return 'Ayer'
    }

    if (
      difference >=
        2 &&
      difference <=
        6
    ) {
      return (
        weekDayNames[
          activityDate.getDay()
        ]
      )
    }

    return `${activityDate.getDate()} de ${
      monthNames[
        activityDate.getMonth()
      ]
    }`
  }

  /*
   * ========================================
   * USUARIO PARA NOTIFICACIÓN
   * ========================================
   */

  const getNotificationUser = (
    notification:
      SocialNotification,
  ): User => {
    const existingUser =
      users.find(
        (
          user,
        ) =>
          user.id ===
          notification.actorUserId,
      )

    if (
      existingUser
    ) {
      return existingUser
    }

    return {
      id:
        notification.actorUserId,

      name:
        notification.actorName,

      avatar:
        notification.actorAvatar,

      fallback:
        notification.actorName
          .trim()
          .charAt(
            0,
          )
          .toUpperCase() ||
        '?',

      avatarColor:
        'bg-violet-500',

      weeklyGoal:
  4,

streakEligibleFrom:
  null,
    }
  }

  /*
   * ========================================
   * UI
   * ========================================
   */

  return (
    <div {...swipe} className="mx-auto w-full max-w-md px-5 pt-8">
      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}

      <header className="mb-5">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold capitalize text-violet-500">
              {
                weekDayNames[
                  today.getDay()
                ]
              }
              ,{' '}
              {
                today.getDate()
              }{' '}
              de{' '}
              {
                monthNames[
                  today.getMonth()
                ]
              }
            </p>

            <h1 className="mt-1 text-3xl font-black tracking-tight text-zinc-800">
              Buen día,{' '}
              {
                currentUser.name
              }{' '}
              👋
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Novedades: reacciones, comentarios, empujoncitos */}
            <button
              type="button"
              aria-label={
                socialUnreadCount > 0
                  ? `Novedades: ${socialUnreadCount} sin ver`
                  : 'Novedades'
              }
              aria-pressed={homeTab === 'news'}
              onClick={() =>
                changeHomeTab(
                  homeTab === 'news'
                    ? 'week'
                    : 'news',
                )
              }
              className={`relative flex h-12 w-12 items-center justify-center rounded-full shadow-sm transition active:scale-95 ${
                homeTab === 'news'
                  ? 'bg-violet-500 text-white'
                  : 'bg-white text-zinc-700'
              }`}
            >
              <Bell
                size={22}
                aria-hidden="true"
              />

              {socialUnreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white">
                  {socialUnreadCount > 9
                    ? '9+'
                    : socialUnreadCount}
                </span>
              )}
            </button>

            <UserAvatar
              user={
                currentUser
              }
              size="lg"
            />
          </div>
        </div>
      </header>

      {/*
        * UN AVISO A LA VEZ: racha en peligro >
        * Wrapped > instalá la app.
        */}
      {notice === 'danger' &&
        currentUser && (
          <StreakDangerBanner
            activities={activities}
            user={currentUser}
            wildcardBalance={
              wildcardBalance
            }
            onLogToday={onAddActivity}
            onDismiss={() =>
              setNoticeTick(
                (tick) => tick + 1,
              )
            }
          />
        )}

      {notice === 'wrapped' && (
        <WrappedBanner
          today={today}
          place="home"
          slim
        />
      )}

      {notice === 'install' && (
        <InstallBanner />
      )}

      <div className="mb-5">
        <SegmentedTabs
          tabs={[
            { id: 'week', label: 'Semana' },
            { id: 'feed', label: 'Movimientos' },
          ]}
          active={homeTab}
          onChange={changeHomeTab}
        />
      </div>

      {homeTab === 'week' && (
      <>
      {onOpenProfile && (
        <YearlyGoalPrompt
          userId={currentUserId}
          onOpen={onOpenProfile}
        />
      )}

      {/* Mascota del grupo */}
      <GroupPetCard
        groupId={groupId}
        activities={activities}
        users={users}
        today={today}
      />

      {/* ================================= */}
      {/* META PERSONAL */}
      {/* ================================= */}

      <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
        <div className="mb-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-zinc-500">
              TU META ESTA SEMANA
            </p>

            <h2 className="mt-1 text-lg font-black text-zinc-800">
              {
                weekActivityCount
              }{' '}
              de{' '}
              {
                weeklyGoal
              }{' '}
              días
            </h2>
          </div>

        </div>

        <div className={`h-3 overflow-hidden rounded-full ${goalReached ? 'bg-green-100' : 'bg-violet-100'}`}>
          <div
            className={`h-full rounded-full transition-all duration-500 ${goalReached ? 'bg-green-500' : 'bg-violet-500'}`}
            style={{
              width:
                `${weeklyProgress}%`,
            }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className={`text-sm font-semibold ${goalReached && !myPause ? 'text-green-600' : 'text-violet-600'}`}>
            {myPause
              ? `${PAUSE_EMOJI[myPause.kind]} En pausa hasta el ${formatPauseDate(myPause.ends_on)}: tu racha está a salvo`
              : joinedThisWeek
              ? 'Ya podés cargar. Tu racha arranca el lunes'
              : weekActivityCount >=
            weeklyGoal
              ? 'Tu parte ya está hecha ✓'
              : weeklyRemaining ===
                  1
                ? 'Te falta 1 día'
                : `Te faltan ${weeklyRemaining} días`}
          </p>

        </div>
      </section>

      {/* ================================= */}
      {/* RACHA DEL GRUPO */}
      {/* ================================= */}

      <GroupStreakCard
        groupId={
          groupId
        }
        activities={
          activities
        }
        users={
          users
        }
        currentUserId={
          currentUserId
        }
        today={
          today
        }
      />

      </>
      )}


      {homeTab === 'news' && (
      <>
      {/* ================================= */}
      {/* NOVEDADES */}
      {/* ================================= */}

      <section className="mb-4 overflow-hidden rounded-[24px] bg-white shadow-sm">
        <button
          type="button"
          onClick={() =>
            setNotificationsOpen(
              (
                current,
              ) =>
                !current,
            )
          }
          className="flex w-full items-center gap-4 p-5 text-left"
        >
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Bell
              size={
                22
              }
            />

            {socialUnreadCount >
              0 && (
              <div className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-500 px-1 text-xs font-bold text-white">
                {socialUnreadCount >
                9
                  ? '9+'
                  : socialUnreadCount}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-wider text-zinc-500">
              NOVEDADES
            </p>

            <p className="mt-1 font-bold text-zinc-800">
              {socialUnreadCount >
              0
                ? `${socialUnreadCount} ${
                    socialUnreadCount ===
                    1
                      ? 'nueva'
                      : 'nuevas'
                  }`
                : 'Todo visto'}
            </p>
          </div>

          {notificationsOpen ? (
            <ChevronUp
              size={
                20
              }
              className="text-zinc-500"
            />
          ) : (
            <ChevronDown
              size={
                20
              }
              className="text-zinc-500"
            />
          )}
        </button>

        {notificationsOpen && (
          <div className="border-t border-zinc-100 px-5 pb-5">
            {socialNotificationsLoading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm font-bold text-zinc-500">
                <LoaderCircle
                  size={
                    18
                  }
                  className="animate-spin"
                />

                Cargando novedades...
              </div>
            ) : socialNotifications.length >
              0 ? (
              <>
                <div className="divide-y divide-zinc-100">
                  {socialNotifications
                    .slice(
                      0,
                      5,
                    )
                    .map(
                      (
                        notification,
                      ) => {
                        const actor =
                          getNotificationUser(
                            notification,
                          )

                        /*
                         * ===========================
                         * EMPUJÓN
                         * ===========================
                         */

                        if (
                          notification.type ===
                          'nudge'
                        ) {
                          return (
                            <div
                              key={
                                notification.id
                              }
                              className="flex w-full items-center gap-3 py-4 text-left"
                            >
                              <div className="relative">
                                <UserAvatar
                                  user={
                                    actor
                                  }
                                  size="md"
                                />

                                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-orange-100 text-xs">
                                  👊
                                </div>
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-sm leading-relaxed text-zinc-600">
                                  <span className="font-bold text-zinc-800">
                                    {
                                      notification.actorName
                                    }
                                  </span>{' '}
                                  te mandó
                                  un{' '}
                                  <span className="font-bold text-orange-600">
                                    empujón
                                    👊
                                  </span>
                                </p>

                                <p className="mt-1 text-xs font-bold text-zinc-500">
                                  Dale,
                                  faltás vos.
                                </p>
                              </div>

                              {!notification.isRead && (
                                <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-500" />
                              )}
                            </div>
                          )
                        }

                        /*
                         * ===========================
                         * PREMIO POR INVITAR
                         * ===========================
                         */

                        if (
                          notification.type ===
                          'referral'
                        ) {
                          return (
                            <div
                              key={
                                notification.id
                              }
                              className="flex w-full items-center gap-3 py-4 text-left"
                            >
                              <div className="relative">
                                <UserAvatar
                                  user={
                                    actor
                                  }
                                  size="md"
                                />

                                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-amber-100 text-xs">
                                  🃏
                                </div>
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-sm leading-relaxed text-zinc-600">
                                  <span className="font-bold text-zinc-800">
                                    {
                                      notification.actorName
                                    }
                                  </span>{' '}
                                  se sumó con tu
                                  invitación.{' '}
                                  <span className="font-bold text-zinc-800">
                                    ¡Ganaste un
                                    comodín!
                                  </span>
                                </p>

                                <p className="mt-1 text-xs font-bold text-zinc-500">
                                  Gracias por
                                  sumar gente 🙌
                                </p>
                              </div>

                              {!notification.isRead && (
                                <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-500" />
                              )}
                            </div>
                          )
                        }

                        /*
                         * ===========================
                         * REACCIÓN / COMENTARIO
                         * ===========================
                         */

                        return (
                          <button
                            key={
                              notification.id
                            }
                            type="button"
                            onClick={() => {
                              if (
                                notification.activityDate
                              ) {
                                onSelectDate(
                                  notification.activityDate,
                                )
                              }
                            }}
                            className="flex w-full items-center gap-3 py-4 text-left"
                          >
                            <div className="relative">
                              <UserAvatar
                                user={
                                  actor
                                }
                                size="md"
                              />

                              <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-violet-100 text-xs">
                                {
                                  notification.emoji ??
                                  '💪'
                                }
                              </div>
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm leading-relaxed text-zinc-600">
                                <span className="font-bold text-zinc-800">
                                  {
                                    notification.actorName
                                  }
                                </span>{' '}
                                {notification.type ===
                                'comment' ? (
                                  <>
                                    comentó
                                    tu{' '}
                                  </>
                                ) : (
                                  <>
                                    reaccionó{' '}
                                    <span className="font-bold">
                                      {
                                        notification.emoji ??
                                        '💪'
                                      }
                                    </span>{' '}
                                    a tu{' '}
                                  </>
                                )}
                                <span className="font-bold text-zinc-800">
                                  {
                                    notification.activityType ??
                                    'actividad'
                                  }
                                </span>
                              </p>

                              <p className="mt-1 text-xs font-bold capitalize text-zinc-500">
                                {notification.activityDate
                                  ? getDateLabel(
                                      notification.activityDate,
                                    )
                                  : ''}

                                {notification.activityDate &&
                                  notification.activityDuration !==
                                    null &&
                                  ' · '}

                                {notification.activityDuration !==
                                  null && (
                                  <>
                                    {
                                      notification.activityDuration
                                    }{' '}
                                    min
                                  </>
                                )}
                              </p>
                            </div>

                            {!notification.isRead && (
                              <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-500" />
                            )}
                          </button>
                        )
                      },
                    )}
                </div>

                {socialUnreadCount >
                  0 && (
                  <button
                    type="button"
                    onClick={() =>
                      void onMarkSocialNotificationsRead()
                    }
                    className="mt-3 w-full rounded-2xl bg-violet-100 py-3 text-sm font-bold text-violet-600 transition active:scale-[0.98]"
                  >
                    Marcar como
                    vistas
                  </button>
                )}
              </>
            ) : (
              <div className="py-6 text-center">
                <p className="font-bold text-zinc-600">
                  Todavía no hay
                  novedades
                </p>

                <p className="mt-1 text-sm text-zinc-500">
                  Las reacciones y
                  los empujones de
                  la banda van a
                  aparecer acá.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      </>
      )}

      {homeTab === 'feed' && (
      <>
      {/* ================================= */}
      {/* ACTIVIDAD RECIENTE */}
      {/* ================================= */}

      <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-wider text-zinc-500">
              ACTIVIDAD RECIENTE
            </p>

            <h2 className="mt-1 text-lg font-black text-zinc-800">
              Últimos movimientos
            </h2>
          </div>

          <button
            type="button"
            onClick={
              openGroupGallery
            }
            className="flex items-center gap-2 rounded-2xl bg-violet-100 px-3 py-2.5 text-xs font-bold text-violet-600 transition active:scale-95"
          >
            <Images
              size={
                18
              }
            />
            Fotos
          </button>
        </div>

        {recentActivities.length >
        0 ? (
          <div className="space-y-4">
            {recentActivities
              .slice(0, feedLimit)
              .map(
              (
                item,
              ) => {
                const {
                  activity,
                  user,
                  dateKey,
                  index,
                } =
                  item

                const isMe =
                  user.id ===
                  currentUserId

                const feedKey =
                  activity.id ??
                  `${dateKey}-${user.id}-${activity.type}-${index}`

                const expanded =
                  openFeedKey === feedKey

                return (
                  <article
                    key={
                      activity.id ??
                      `${dateKey}-${user.id}-${activity.type}-${index}`
                    }
                    className="rounded-[22px] bg-zinc-50 p-3"
                  >
                    {/*
                      * Compacto: una línea. Al tocarla
                      * se ve la foto, la nota, las
                      * reacciones y los comentarios.
                      */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label={`Ver perfil de ${user.name}`}
                        onClick={() =>
                          openMemberProfile(
                            user.id,
                          )
                        }
                        className="shrink-0 transition active:scale-95"
                      >
                        <UserAvatar
                          user={user}
                          size="sm"
                        />
                      </button>

                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() =>
                          setOpenFeedKey(
                            expanded
                              ? null
                              : feedKey,
                          )
                        }
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-zinc-800">
                            {isMe
                              ? 'Vos'
                              : user.name}{' '}
                            <span className="font-semibold text-zinc-600">
                              · {getActivityEmoji(activity.type)}{' '}
                              {activity.type} ·{' '}
                              {activity.duration} min
                            </span>
                          </p>

                          <p className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
                            <span className="capitalize">
                              {getDateLabel(dateKey)}
                            </span>

                            {activity.photo_url && (
                              <span aria-label="Tiene foto">📷</span>
                            )}

                            {(activity.reactions?.length ?? 0) > 0 && (
                              <span>
                                {activity.reactions![0].emoji}{' '}
                                {activity.reactions!.length}
                              </span>
                            )}

                            {(activity.comments?.length ?? 0) > 0 && (
                              <span>
                                💬 {activity.comments!.length}
                              </span>
                            )}

                            {activity.recovered_with_wildcard && (
                              <span className="text-amber-700">
                                Día recuperado
                              </span>
                            )}
                          </p>
                        </div>

                        <ChevronDown
                          size={18}
                          aria-hidden="true"
                          className={`shrink-0 text-zinc-400 transition ${
                            expanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {activity.pending && (
                      <div className="mt-2">
                        <PendingBadge />
                      </div>
                    )}

                    {expanded && (
                      <div className="mt-2">
                        <Nickname
                          userId={user.id}
                        />

                        <ActivityMoodNote
                          mood={activity.mood}
                          note={activity.note}
                        />

                        {activity.photo_url && (
                          <ActivityPhoto
                            url={
                              activity.photo_url
                            }
                            alt={`${activity.type} de ${user.name}`}
                          />
                        )}

                        {activity.id &&
                          !activity.pending && (
                          <div className="mt-1">
                            <ReactionBar
                              reactions={
                                activity.reactions ??
                                []
                              }
                              currentUserId={
                                currentUserId
                              }
                              onReact={(
                                emoji,
                              ) =>
                                onReactActivity(
                                  activity.id!,
                                  emoji,
                                )
                              }
                            />
                          </div>
                        )}

                        <div className="mt-2 flex flex-wrap gap-2">
                        {isMe &&
                          activity.id &&
                          !activity.pending &&
                          onEditActivity && (
                            <button
                              type="button"
                              onClick={() =>
                                onEditActivity(
                                  dateKey,
                                  activity.id!,
                                )
                              }
                              className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-zinc-700 shadow-sm"
                            >
                              Editar o borrar
                            </button>
                          )}

                        <button
                          type="button"
                          onClick={() =>
                            onSelectDate(
                              dateKey,
                            )
                          }
                          className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-violet-600 shadow-sm"
                        >
                          {(activity.comments?.length ?? 0) > 0
                            ? `Ver ${activity.comments!.length} ${
                                activity.comments!.length === 1
                                  ? 'comentario'
                                  : 'comentarios'
                              }`
                            : 'Comentar'}
                        </button>
                        </div>
                      </div>
                    )}
                  </article>
                )
              },
            )}

            {recentActivities.length >
              FEED_COLLAPSED && (
              <ShowMoreButton
                expanded={
                  feedLimit >=
                  recentActivities.length
                }
                hiddenCount={
                  recentActivities.length -
                  feedLimit
                }
                noun="movimientos"
                onToggle={() =>
                  setFeedLimit((current) =>
                    current >=
                    recentActivities.length
                      ? FEED_COLLAPSED
                      : recentActivities.length,
                  )
                }
              />
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-zinc-50 px-4 py-6 text-center">
            <p className="font-bold text-zinc-700">
              Todavía nadie cargó nada
            </p>

            <p className="mt-1 text-sm text-zinc-500">
              ¿Arrancás vos?
            </p>

            <button
              type="button"
              onClick={() => onAddActivity()}
              className="mt-3 rounded-2xl bg-violet-500 px-5 py-3 text-sm font-bold text-white transition active:scale-[0.98]"
            >
              Cargar actividad
            </button>
          </div>
        )}
      </section>

      </>
      )}

    </div>
  )
}

export default Home