import {
  Flame,
  Trophy,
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

  return (
    <>
          <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <Trophy
                size={
                  20
                }
                className="text-yellow-500"
              />

              <h2 className="text-lg font-black text-zinc-800">
                Esta semana
              </h2>
            </div>

            <div className="space-y-2">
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
          </section>

          <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
            <h2 className="text-lg font-black text-zinc-800">
              Rachas personales
            </h2>

            <div className="mt-3 space-y-2">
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
          </section>
    </>
  )
}

export default RankingPanel
