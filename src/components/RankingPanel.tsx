import {
  Flame,
  Trophy,
  ChevronDown,
} from 'lucide-react'

import {
  getBestStreak,
  getCurrentStreak,
  getWeekActivityCount,
} from '../utils/activityStats'

import type {
  ActivitiesByDate,
  User,
} from '../types'

import Nickname from './Nickname'
import { useRememberedState } from '../hooks/useRememberedState'
import UserAvatar from './UserAvatar'

import {
  openMemberProfile,
} from '../lib/socialPanels'

import { usePauses } from '../lib/pauses'
import {
  formatPauseDate,
  getActivePause,
  PAUSE_EMOJI,
  PAUSE_LABEL,
} from '../lib/pauseRegistry'
import { formatDateKey } from '../utils/date'

type Props = {
  activities: ActivitiesByDate
  users: User[]
  currentUserId: string
  today: Date
}

/*
 * ========================================
 * RANKING DE LA SEMANA
 * ========================================
 *
 * Por días activos. No cambia la racha del
 * grupo. (Antes vivía en Rachas; ahora en
 * Grupo → Ranking.)
 */
function RankingPanel({
  activities,
  users,
  currentUserId,
  today,
}: Props) {
  // En pausa: al final, con su cartelito.
  const pauses = usePauses()
  const todayKey = formatDateKey(today)

  /*
   * ========================================
   * RANKING SEMANAL
   * ========================================
   */

  const ranking =
    users
      .map(
        (
          user,
        ) => ({
          user,

          weekDays:
            getWeekActivityCount(
              activities,
              user.id,
              today,
            ),

          currentStreak:
            getCurrentStreak(
              activities,
              user.id,
              today,
            ),

          bestStreak:
            getBestStreak(
              activities,
              user.id,
            ),

          pause: getActivePause(
            pauses,
            user.id,
            todayKey,
          ),
        }),
      )
      .sort(
        (
          a,
          b,
        ) => {
          if (Boolean(a.pause) !== Boolean(b.pause)) {
            return a.pause ? 1 : -1
          }

          if (
            b.weekDays !==
            a.weekDays
          ) {
            return (
              b.weekDays -
              a.weekDays
            )
          }

          return (
            b.currentStreak -
            a.currentStreak
          )
        },
      )

  const medals = [
    '🥇',
    '🥈',
    '🥉',
  ]

  /*
   * Desplegables (para no tener que scrollear).
   * Se recuerda cómo los dejaste.
   */
  const [weekOpen, setWeekOpen] =
    useRememberedState('rank-week', 'open', ['open', 'closed'])
  const [streaksOpen, setStreaksOpen] =
    useRememberedState('rank-streaks', 'closed', ['open', 'closed'])

  const myPosition =
    ranking.findIndex((item) => item.user.id === currentUserId) + 1
  const me = ranking.find((item) => item.user.id === currentUserId)

  return (
    <>
          <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
            <button
              type="button"
              aria-expanded={weekOpen === 'open'}
              onClick={() => setWeekOpen(weekOpen === 'open' ? 'closed' : 'open')}
              className="flex min-h-11 w-full items-center gap-2 text-left"
            >
              <Trophy
                size={
                  20
                }
                className="text-yellow-500"
              />

              <h2 className="flex-1 text-lg font-black text-zinc-800">
                Esta semana
              </h2>

              {weekOpen === 'closed' && myPosition > 0 && (
                <span className="text-xs font-bold text-zinc-500">
                  Vas {myPosition}° de {ranking.length}
                </span>
              )}

              <ChevronDown
                size={18}
                className={`shrink-0 text-zinc-400 transition ${weekOpen === 'open' ? 'rotate-180' : ''}`}
              />
            </button>

            {weekOpen === 'open' && (
            <div className="mt-2 space-y-2">
              {ranking.map(
                (
                  item,
                  index,
                ) => {
                  const goal =
                    item.user
                      .weeklyGoal ??
                    4

                  const completed =
                    item.weekDays >=
                    goal

                  return (
                    <div
                      key={
                        item.user.id
                      }
                      className={`flex items-center gap-2.5 rounded-2xl px-2.5 py-2 ${
                        item.user.id ===
                        currentUserId
                          ? 'bg-violet-50'
                          : 'bg-zinc-50'
                      }`}
                    >
                      <div className="w-6 text-center text-base">
                        {item.pause
                          ? PAUSE_EMOJI[item.pause.kind]
                          : medals[
                              index
                            ] ??
                            `${index + 1}.`}
                      </div>

                      <button
                        type="button"
                        aria-label={`Ver perfil de ${item.user.name}`}
                        onClick={() =>
                          openMemberProfile(
                            item.user.id,
                          )
                        }
                        className="shrink-0 transition active:scale-95"
                      >
                        <UserAvatar
                          user={
                            item.user
                          }
                          size="md"
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-bold text-zinc-800">
                            {item.user.id ===
                            currentUserId
                              ? 'Vos'
                              : item.user.name}
                          </p>

                          {completed && !item.pause && (
                            <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-bold text-green-600">
                              META ✓
                            </span>
                          )}
                        </div>

                        <Nickname
                          userId={
                            item.user.id
                          }
                          className="mt-0.5"
                        />

                        <p className="text-xs text-zinc-500">
                          {item.pause
                            ? `${PAUSE_LABEL[item.pause.kind]} hasta el ${formatPauseDate(item.pause.ends_on)}`
                            : `${item.weekDays}/${goal} días`}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 text-sm font-bold text-orange-500">
                        <Flame
                          size={
                            16
                          }
                          className="fill-orange-400"
                        />

                        {
                          item.currentStreak
                        }
                      </div>
                    </div>
                  )
                },
              )}
            </div>
            )}
          </section>

          <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
            <button
              type="button"
              aria-expanded={streaksOpen === 'open'}
              onClick={() => setStreaksOpen(streaksOpen === 'open' ? 'closed' : 'open')}
              className="flex min-h-11 w-full items-center gap-2 text-left"
            >
              <h2 className="flex-1 text-lg font-black text-zinc-800">
                Rachas personales
              </h2>

              {streaksOpen === 'closed' && me && (
                <span className="text-xs font-bold text-zinc-500">
                  Tu récord: {me.bestStreak} {me.bestStreak === 1 ? 'día' : 'días'}
                </span>
              )}

              <ChevronDown
                size={18}
                className={`shrink-0 text-zinc-400 transition ${streaksOpen === 'open' ? 'rotate-180' : ''}`}
              />
            </button>

            {streaksOpen === 'open' && (
            <div className="mt-2 space-y-2">
              {ranking.map(
                (
                  item,
                ) => (
                  <div
                    key={
                      item.user.id
                    }
                    className="flex items-center gap-3"
                  >
                    <button
                      type="button"
                      aria-label={`Ver perfil de ${item.user.name}`}
                      onClick={() =>
                        openMemberProfile(
                          item.user.id,
                        )
                      }
                      className="shrink-0 transition active:scale-95"
                    >
                      <UserAvatar
                        user={
                          item.user
                        }
                        size="md"
                      />
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-zinc-800">
                        {item.user.id ===
                        currentUserId
                          ? 'Vos'
                          : item.user.name}
                      </p>

                      <p className="text-xs text-zinc-500">
                        Récord:{' '}
                        {
                          item.bestStreak
                        }{' '}
                        {item.bestStreak ===
                        1
                          ? 'día'
                          : 'días'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1">
                      <span className="text-sm">
                        🔥
                      </span>

                      <p className="text-xs font-bold text-orange-500">
                        {
                          item.currentStreak
                        }{' '}
                        {item.currentStreak ===
                        1
                          ? 'día'
                          : 'días'}
                      </p>
                    </div>
                  </div>
                ),
              )}
            </div>
            )}
          </section>
    </>
  )
}

export default RankingPanel
