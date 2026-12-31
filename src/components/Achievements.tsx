import {
  Gift,
  LoaderCircle,
  Trophy,
} from 'lucide-react'

import {
  useMemo,
  useState,
} from 'react'

import type {
  ActivitiesByDate,
} from '../types'

import {
  getAchievements,
  getClaimableAchievements,
  giftLabel,
  tierHasGift,
} from '../utils/achievements'

import type {
  ClaimResult,
} from '../hooks/useAchievementClaims'

import {
  showToast,
} from '../lib/feedback'

import {
  celebrate,
} from '../lib/celebrate'

type Props = {
  activities: ActivitiesByDate
  currentUserId: string

  /*
   * Regalos (si la migración está corrida).
   */
  giftsEnabled: boolean
  claimed: Set<string>
  onClaim: (
    achievementId: string,
  ) => Promise<ClaimResult>
}

/* Cuántos conseguidos se ven antes de "Ver todos". */
const UNLOCKED_COLLAPSED = 4

function Achievements({
  activities,
  currentUserId,
  giftsEnabled,
  claimed,
  onClaim,
}: Props) {
  const [showAllUnlocked, setShowAllUnlocked] =
    useState(false)

  const [showLocked, setShowLocked] =
    useState(false)

  const [claiming, setClaiming] =
    useState<string | null>(null)

  const [claimingAll, setClaimingAll] =
    useState(false)

  /*
   * Los que tienen regalo para reclamar
   * van primero, así se ven en la
   * primera página.
   */
  const achievements = useMemo(() => {
    const list = getAchievements(
      activities,
      currentUserId,
    )

    const byState = [
      ...list.filter((item) => item.unlocked),
      ...list.filter((item) => !item.unlocked),
    ]

    if (!giftsEnabled) {
      return byState
    }

    const claimable = new Set(
      getClaimableAchievements(
        list,
        claimed,
      ).map((item) => item.id),
    )

    return [
      ...byState.filter((item) =>
        claimable.has(item.id),
      ),
      ...byState.filter(
        (item) => !claimable.has(item.id),
      ),
    ]
  }, [
    activities,
    currentUserId,
    giftsEnabled,
    claimed,
  ])

  const claimable = giftsEnabled
    ? getClaimableAchievements(
        achievements,
        claimed,
      )
    : []

  const announce = (
    result: Extract<
      ClaimResult,
      {
        ok: true
      }
    >,
  ) => {
    celebrate(
      result.crown ? '👑' : '🃏',
      '¡Regalo reclamado!',
    )

    showToast(
      result.crown
        ? '¡+1 comodín y corona 👑 por 7 días!'
        : '¡+1 comodín! 🃏',
      'success',
    )
  }

  const claimOne = async (
    achievementId: string,
  ) => {
    if (claiming || claimingAll) {
      return
    }

    setClaiming(achievementId)

    try {
      const result =
        await onClaim(achievementId)

      if (result.ok) {
        announce(result)
      } else {
        showToast(result.message)
      }
    } finally {
      setClaiming(null)
    }
  }

  const claimAll = async () => {
    if (claiming || claimingAll) {
      return
    }

    setClaimingAll(true)

    let wildcards = 0
    let crowns = 0
    let stopMessage: string | null = null

    try {
      for (const item of claimable) {
        const result = await onClaim(
          item.id,
        )

        if (!result.ok) {
          stopMessage = result.message
          break
        }

        wildcards += 1

        if (result.crown) {
          crowns += 1
        }
      }
    } finally {
      setClaimingAll(false)
    }

    if (wildcards > 0) {
      celebrate(
        crowns > 0 ? '👑' : '🃏',
        '¡Regalos reclamados!',
      )

      showToast(
        `¡+${wildcards} ${wildcards === 1 ? 'comodín' : 'comodines'}${
          crowns > 0
            ? ' y corona 👑'
            : ''
        }!`,
        'success',
      )
    }

    if (stopMessage) {
      showToast(stopMessage, 'info', {
        durationMs: 6000,
      })
    }
  }

  /*
   * ========================================
   * SIN PÁGINAS
   * ========================================
   *
   * Arriba los que tienen regalo, después
   * los conseguidos (4 y "Ver todos") y al
   * final, plegados, los que faltan.
   */

  const unlockedList = achievements.filter(
    (achievement) => achievement.unlocked,
  )

  const lockedList = achievements.filter(
    (achievement) => !achievement.unlocked,
  )

  const unlockedCount = unlockedList.length

  const visibleAchievements = [
    ...(showAllUnlocked
      ? unlockedList
      : unlockedList.slice(
          0,
          UNLOCKED_COLLAPSED,
        )),
    ...(showLocked ? lockedList : []),
  ]

  const hiddenUnlocked =
    unlockedList.length -
    (showAllUnlocked
      ? unlockedList.length
      : Math.min(
          unlockedList.length,
          UNLOCKED_COLLAPSED,
        ))

  /*
   * ========================================
   * UI
   * ========================================
   */

  return (
    <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
      {/* HEADER */}

      <div className="mb-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-violet-500">
              TUS LOGROS
            </p>

            <h2 className="mt-1 text-lg font-black leading-tight text-zinc-800">
              Lo que ya conseguiste
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              {unlockedCount} de{' '}
              {achievements.length}{' '}
              desbloqueados
            </p>
          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-yellow-50 text-yellow-500">
            <Trophy
              size={22}
            />
          </div>
        </div>

      </div>

      {/* REGALOS PARA RECLAMAR */}

      {claimable.length > 0 && (
        <div className="mb-4 flex items-center gap-3 rounded-[22px] bg-gradient-to-r from-amber-400 via-orange-400 to-fuchsia-500 p-4 text-white shadow-md shadow-orange-100">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/25">
            <Gift size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold leading-tight">
              {claimable.length === 1
                ? 'Tenés 1 regalo para reclamar'
                : `Tenés ${claimable.length} regalos para reclamar`}
            </p>

            <p className="mt-0.5 text-xs font-semibold text-white/85">
              Comodines y coronas por tus logros
            </p>
          </div>

          {claimable.length > 1 && (
            <button
              type="button"
              onClick={() =>
                void claimAll()
              }
              disabled={
                claimingAll ||
                Boolean(claiming)
              }
              className="flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-orange-600 transition active:scale-95 disabled:opacity-70"
            >
              {claimingAll && (
                <LoaderCircle
                  size={14}
                  className="animate-spin"
                />
              )}
              Todos
            </button>
          )}
        </div>
      )}

      {/* LOGROS */}

      <div className="grid grid-cols-2 gap-3">
        {visibleAchievements.map(
          (achievement) => {
            const unlocked =
              achievement.unlocked

            const hasGift =
              giftsEnabled &&
              tierHasGift(
                achievement.tier,
              )

            const isClaimed =
              claimed.has(
                achievement.id,
              )

            const canClaim =
              hasGift &&
              unlocked &&
              !isClaimed

            const progress =
              Math.min(
                (
                  achievement.current /
                  achievement.goal
                ) * 100,
                100,
              )

            const Icon =
              achievement.icon

            return (
              <div
                key={
                  achievement.id
                }
                className={`flex min-h-[185px] flex-col rounded-[22px] p-4 ${
                  unlocked
                    ? 'bg-violet-50'
                    : 'bg-zinc-50'
                }`}
              >
                {/* ICONO */}

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                    unlocked
                      ? 'bg-violet-500 text-white'
                      : 'bg-zinc-200 text-zinc-500'
                  }`}
                >
                  <Icon
                    size={20}
                  />
                </div>

                {/* TEXTO */}

                <h3
                  className={`mt-3 text-sm font-bold ${
                    unlocked
                      ? 'text-zinc-800'
                      : 'text-zinc-500'
                  }`}
                >
                  {
                    achievement.title
                  }
                </h3>

                <p className="mt-1 flex-1 text-xs leading-relaxed text-zinc-500">
                  {
                    achievement.description
                  }
                </p>

                {/* ESTADO */}

                {canClaim ? (
                  <button
                    type="button"
                    onClick={() =>
                      void claimOne(
                        achievement.id,
                      )
                    }
                    disabled={
                      Boolean(claiming) ||
                      claimingAll
                    }
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-2 py-2 text-xs font-bold text-white shadow-sm shadow-orange-200 transition active:scale-95 disabled:opacity-70"
                  >
                    {claiming ===
                    achievement.id ? (
                      <LoaderCircle
                        size={13}
                        className="animate-spin"
                      />
                    ) : (
                      <Gift size={13} />
                    )}
                    Reclamar
                  </button>
                ) : unlocked ? (
                  <p className="mt-3 text-xs font-bold text-violet-600">
                    {hasGift && isClaimed
                      ? 'Desbloqueado · 🎁 ✓'
                      : 'Desbloqueado'}
                  </p>
                ) : (
                  <>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-200">
                      <div
                        className="h-full rounded-full bg-violet-400 transition-all duration-500"
                        style={{
                          width:
                            `${progress}%`,
                        }}
                      />
                    </div>

                    <p className="mt-1.5 text-xs font-bold text-zinc-500">
                      {Math.min(
                        achievement.current,
                        achievement.goal,
                      )}{' '}
                      /{' '}
                      {
                        achievement.goal
                      }
                    </p>
                  </>
                )}

                {hasGift &&
                  !isClaimed && (
                    <p
                      className={`mt-1.5 text-xs font-bold ${
                        canClaim
                          ? 'text-orange-500'
                          : 'text-amber-500/80'
                      }`}
                    >
                      🎁{' '}
                      {giftLabel(
                        achievement.tier,
                      )}
                    </p>
                  )}
              </div>
            )
          },
        )}
      </div>

      {/* VER MÁS */}

      <div className="mt-4 flex flex-col gap-2">
        {hiddenUnlocked > 0 && (
          <button
            type="button"
            onClick={() =>
              setShowAllUnlocked(true)
            }
            className="w-full rounded-2xl bg-violet-100 py-3 text-sm font-bold text-violet-600 transition active:scale-[0.98]"
          >
            Ver todos los que conseguiste ({unlockedCount})
          </button>
        )}

        {lockedList.length > 0 && (
          <button
            type="button"
            aria-expanded={showLocked}
            onClick={() =>
              setShowLocked((open) => !open)
            }
            className="w-full rounded-2xl bg-zinc-100 py-3 text-sm font-bold text-zinc-600 transition active:scale-[0.98]"
          >
            {showLocked
              ? 'Ocultar los que faltan'
              : `Ver los ${lockedList.length} que te faltan`}
          </button>
        )}
      </div>
    </section>
  )
}

export default Achievements