import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
} from 'react'

import type {
  GroupTab,
} from './pages/Grupo'

import type {
  ProgressTab,
} from './pages/Progreso'

import {
  touchAppUsage,
} from './lib/admin'

import {
  getActivityEmoji,
  isBuiltInType,
} from './data/activities'

import {
  showToast,
} from './lib/feedback'

import {
  retryImport,
} from './lib/appVersion'

import type {
  Session,
} from '@supabase/supabase-js'

import ActivityModal from './components/ActivityModal'
import BottomNavigation from './components/BottomNavigation'
import ChallengesSection from './components/ChallengesSection'
import DayDetailModal from './components/DayDetailModal'
import GroupHeader from './components/GroupHeader'
import { shouldShowRewards } from './utils/rewards'
import NotificationPrompt from './components/NotificationPrompt'
import { useRememberedState } from './hooks/useRememberedState'
import { loadPauses, usePauses } from './lib/pauses'
import MegaphoneBanner from './components/MegaphoneBanner'
import MilestoneCelebration from './components/MilestoneCelebration'
import SocialPanelsHost from './components/SocialPanelsHost'
import TurnReminderModal from './components/TurnReminderModal'
import ConsistencyRewardModal from './components/ConsistencyRewardModal'
import WhatsNewModal from './components/WhatsNewModal'
import {
  ErrorScreen,
  LoadingScreen,
  PageSkeleton,
} from './components/StatusScreen'

import Home from './pages/Home'

/*
 * Pantallas que no se ven al abrir la app:
 * se descargan recién cuando hacen falta.
 */
const GroupSetup = lazy(() =>
  retryImport(() => import('./pages/GroupSetup')),
)
const InviteJoin = lazy(() =>
  retryImport(() => import('./pages/InviteJoin')),
)
const Onboarding = lazy(() =>
  retryImport(() => import('./pages/Onboarding')),
)
const Perfil = lazy(() =>
  retryImport(() => import('./pages/Perfil')),
)
const Grupo = lazy(() =>
  retryImport(() => import('./pages/Grupo')),
)
const Progreso = lazy(() =>
  retryImport(() => import('./pages/Progreso')),
)

import {
  useAccount,
} from './hooks/useAccount'

import {
  useActivityActions,
} from './hooks/useActivityActions'

import {
  useActivityModal,
} from './hooks/useActivityModal'

import {
  useOfflineSync,
} from './hooks/useOfflineSync'

import {
  usePullToRefresh,
} from './hooks/usePullToRefresh'

import {
  useAchievementClaims,
} from './hooks/useAchievementClaims'

import WeeklyRecap from './components/WeeklyRecap'

import {
  computeWeekRecap,
  getLastWeekStart,
  markRecapSeen,
  wasRecapSeen,
} from './utils/weeklyRecap'

import {
  getAchievements,
  getClaimableAchievements,
} from './utils/achievements'

import PullToRefreshIndicator from './components/PullToRefreshIndicator'

import {
  useChallenges,
} from './hooks/useChallenges'

import {
  useGroupData,
} from './hooks/useGroupData'

import {
  useLoadGroupPerks,
} from './hooks/useGroupPerks'

import {
  useInviteLink,
} from './hooks/useInviteLink'

import {
  useProfileActions,
} from './hooks/useProfileActions'

import {
  useSocialNotifications,
} from './hooks/useSocialNotifications'

import {
  useWildcards,
} from './hooks/useWildcards'

import {
  claimReferral,
} from './lib/referrals'

import {
  closeSocialPanel,
} from './lib/socialPanels'

import {
  markWhatsNewSeen,
  shouldShowWhatsNew,
} from './lib/whatsNew'

import {
  formatDateKey,
} from './utils/date'

import type {
  Activity,
  Group,
  PhotoChange,
  View,
} from './types'

type Props = {
  session: Session
}

/*
 * ========================================
 * RACHA APP
 * ========================================
 *
 * Junta las piezas: la lógica vive en los
 * hooks y acá solo se decide qué pantalla
 * mostrar y se conectan los eventos.
 */

function RachaApp({
  session,
}: Props) {
  /*
   * FECHA
   */

  const today = useMemo(
    () => new Date(),
    [],
  )

  const todayKey =
    formatDateKey(today)

  const currentUserId =
    session.user.id

  /*
   * Aviso de errores: asociar el id del
   * usuario (sin nombre ni mail).
   */
  useEffect(() => {
    if (!import.meta.env.VITE_SENTRY_DSN) {
      return
    }

    void import('./lib/monitoring').then(
      ({ setMonitoringUser }) =>
        setMonitoringUser(currentUserId),
    )
  }, [currentUserId])

  /*
   * ESTADO
   */

  const account =
    useAccount(currentUserId)

  const {
    profile,
    groups,
    activeGroup,
  } = account

  const invite = useInviteLink()

  const groupData = useGroupData(
    activeGroup,
    currentUserId,
  )

  const {
    users,
    activities,
  } = groupData

  useLoadGroupPerks(
    activeGroup?.id ?? null,
  )

  const groupChallenges =
    useChallenges(
      activeGroup?.id ?? null,
      currentUserId,
    )

  const {
    balance: wildcardBalance,
    consistencyRun,
    consistencyAtCap,
    justEarned: consistencyEarned,
    dismissJustEarned:
      dismissConsistencyEarned,
    recoveredDates:
      wildcardRecoveryDates,
    refresh: refreshWildcards,
  } = useWildcards(currentUserId)

  const {
    notifications: socialNotifications,
    unreadCount: socialUnreadCount,
    loading: socialNotificationsLoading,
    markAllRead:
      markSocialNotificationsRead,
  } = useSocialNotifications({
    userId: currentUserId,
    groupId: activeGroup?.id ?? '',
  })

  const [view, setView] =
    useState<View>('home')

  /*
   * Pestaña elegida dentro de Grupo y de
   * Progreso.
   */
  // Se recuerdan: al volver, te deja donde estabas.
  const [groupTab, setGroupTab] =
    useRememberedState<GroupTab>('group', 'ranking', [
      'ranking',
      'tournament',
    ])

  const [progressTab, setProgressTab] =
    useRememberedState<ProgressTab>('progress', 'calendar', [
      'calendar',
      'achievements',
      'stats',
      'weight',
    ])

  /*
   * REGALOS DE LOGROS
   */
  const achievementClaims =
    useAchievementClaims(currentUserId)

  const claimableAchievements =
    useMemo(
      () =>
        achievementClaims.available
          ? getClaimableAchievements(
              getAchievements(
                activities,
                currentUserId,
              ),
              achievementClaims.claimed,
            ).length
          : 0,
      [
        activities,
        currentUserId,
        achievementClaims.available,
        achievementClaims.claimed,
      ],
    )

  /*
   * Puntito de regalos: solo si se puede
   * reclamar algo (los comodines topean en 6)
   * y hay regalos que todavía no viste. Al
   * entrar a Logros se apaga hasta que
   * aparezca uno nuevo.
   */
  const seenKey = `racha-claimable-seen-${currentUserId}`

  const [seenClaimable, setSeenClaimable] =
    useState(() => {
      try {
        return Number(localStorage.getItem(seenKey) ?? 0) || 0
      } catch {
        return 0
      }
    })

  const canClaimMore = (wildcardBalance ?? 0) < 6

  const claimBadge =
    canClaimMore && claimableAchievements > seenClaimable
      ? claimableAchievements
      : 0

  const markClaimableSeen = () => {
    setSeenClaimable(claimableAchievements)

    try {
      localStorage.setItem(seenKey, String(claimableAchievements))
    } catch {
      // Sin almacenamiento: no pasa nada.
    }
  }

  const changeProgressTab = (tab: ProgressTab) => {
    if (tab === 'achievements') {
      markClaimableSeen()
    }

    setProgressTab(tab)
  }

  /*
   * Al entrar a Progreso con regalos nuevos
   * para reclamar, se abre directo en Logros.
   */
  const changeView = (next: View) => {
    if (
      next === 'progress' &&
      view !== 'progress' &&
      claimBadge > 0
    ) {
      changeProgressTab('achievements')
    } else if (
      next === 'progress' &&
      progressTab === 'achievements'
    ) {
      markClaimableSeen()
    }

    setView(next)
  }

  const claimAchievement = async (
    achievementId: string,
  ) => {
    if (!activeGroup) {
      return {
        ok: false as const,
        message: 'Elegí un grupo primero.',
      }
    }

    const result =
      await achievementClaims.claim(
        activeGroup.id,
        achievementId,
      )

    if (result.ok) {
      await refreshWildcards()
    }

    return result
  }

  /*
   * TIRAR HACIA ABAJO PARA ACTUALIZAR
   * (solo en Inicio)
   */
  const { reload: reloadGroupData } =
    groupData

  const pullToRefresh =
    usePullToRefresh(
      view === 'home',
      async () => {
        if (!navigator.onLine) {
          showToast(
            'Sin conexión: te mostramos lo último guardado.',
            'info',
          )

          return
        }

        await Promise.all([
          reloadGroupData(),
          refreshWildcards(),
        ])
      },
    )

  /*
   * "Qué hay de nuevo" ya no se abre solo:
   * aparece un puntito en Perfil y se abre
   * desde Perfil › Cuenta.
   */
  const [whatsNewUnseen, setWhatsNewUnseen] =
    useState(shouldShowWhatsNew)

  const [showWhatsNew, setShowWhatsNew] =
    useState(false)

  const closeWhatsNew = () => {
    markWhatsNewSeen()
    setWhatsNewUnseen(false)
    setShowWhatsNew(false)
  }

  const [selectedDate, setSelectedDate] =
    useState<string | null>(null)

  /*
   * Al abrir un día viejo se completan sus
   * comentarios (ver lib/groupData.ts).
   */
  const { loadDayDetails } = groupData

  useEffect(() => {
    if (selectedDate) {
      void loadDayDetails(selectedDate)
    }
  }, [selectedDate, loadDayDetails])

  const activityModal =
    useActivityModal({
      todayKey,
      currentUserId,
      activities,
      wildcardRecoveryDates,
    })

  /*
   * ACCIONES
   */

  const activityActions =
    useActivityActions({
      activeGroup,
      currentUserId,
      todayKey,
      activities,
      setActivities:
        groupData.setActivities,
      refreshWildcards,
    })

  /*
   * Actividades guardadas sin señal: se
   * muestran y se envían al volver internet.
   */
  useOfflineSync({
    userId: currentUserId,
    activeGroupId:
      activeGroup?.id ?? null,
    ready:
      Boolean(activeGroup) &&
      !groupData.loading &&
      !groupData.error,
    setActivities:
      groupData.setActivities,
    refreshWildcards,
  })

  const profileActions =
    useProfileActions({
      activeGroup,
      currentUserId,
      setProfile: account.setProfile,
      setUsers: groupData.setUsers,
    })

  const currentUser = users.find(
    (user) => user.id === currentUserId,
  )

  /*
   * PAUSAS de la gente del grupo (para la
   * racha, el ranking y la mascota).
   * Re-render cuando cambian.
   */
  usePauses()

  const memberIdsKey = users
    .map((user) => user.id)
    .sort()
    .join(',')

  useEffect(() => {
    if (!memberIdsKey) {
      return
    }

    void loadPauses(memberIdsKey.split(','))
  }, [memberIdsKey])

  /*
   * USO DIARIO: anota que abriste la app hoy
   * (para el panel de admin). Como mucho
   * cada 15 minutos.
   */
  useEffect(() => {
    void touchAppUsage(currentUserId)

    const onVisible = () => {
      if (
        document.visibilityState ===
        'visible'
      ) {
        void touchAppUsage(currentUserId)
      }
    }

    document.addEventListener(
      'visibilitychange',
      onVisible,
    )

    return () => {
      document.removeEventListener(
        'visibilitychange',
        onVisible,
      )
    }
  }, [currentUserId])

  /*
   * DEPORTES PROPIOS (los tuyos, más
   * recientes primero)
   */
  const customSports = useMemo(() => {
    const seen = new Map<
      string,
      string
    >()

    Object.keys(activities)
      .sort()
      .reverse()
      .forEach((dateKey) => {
        ;(
          activities[dateKey]?.[
            currentUserId
          ] ?? []
        ).forEach((activity) => {
          if (
            !isBuiltInType(activity.type) &&
            !seen.has(activity.type)
          ) {
            seen.set(
              activity.type,
              getActivityEmoji(
                activity.type,
              ),
            )
          }
        })
      })

    return [...seen].map(
      ([name, emoji]) => ({
        name,
        emoji,
      }),
    )
  }, [activities, currentUserId])

  /*
   * Tus deportes más usados (los 6 que se
   * ven primero al cargar una actividad).
   */
  const favoriteSports = useMemo(() => {
    const counts = new Map<
      string,
      number
    >()

    Object.values(activities).forEach(
      (day) => {
        ;(day[currentUserId] ?? []).forEach(
          (activity) =>
            counts.set(
              activity.type,
              (counts.get(activity.type) ??
                0) + 1,
            ),
        )
      },
    )

    return [...counts]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([type]) => type)
  }, [activities, currentUserId])

  /*
   * TU SEMANA EN 10 SEGUNDOS
   *
   * Una vez por semana y por grupo, si
   * alguien del grupo se movió la semana
   * pasada.
   */
  const lastWeekStart = useMemo(
    () => getLastWeekStart(today),
    [today],
  )

  const lastWeekKey =
    formatDateKey(lastWeekStart)

  const [recapClosed, setRecapClosed] =
    useState<string | null>(null)

  const recapId = activeGroup
    ? `${activeGroup.id}:${lastWeekKey}`
    : null

  const shouldShowRecap = (() => {
    if (
      !activeGroup ||
      !currentUser ||
      groupData.loading ||
      groupData.error ||
      recapClosed === recapId ||
      wasRecapSeen(
        currentUserId,
        activeGroup.id,
        lastWeekKey,
      )
    ) {
      return false
    }

    const recap = computeWeekRecap(
      activities,
      users,
      currentUserId,
      lastWeekStart,
    )

    if (recap.group.totalDays === 0) {
      return false
    }

    /*
     * Recién llegado al grupo y sin nada
     * la semana pasada: no tiene sentido.
     */
    return (
      recap.days > 0 ||
      !currentUser.streakEligibleFrom ||
      currentUser.streakEligibleFrom <=
        lastWeekKey
    )
  })()

  const closeRecap = () => {
    if (activeGroup) {
      markRecapSeen(
        currentUserId,
        activeGroup.id,
        lastWeekKey,
      )
    }

    setRecapClosed(recapId)
  }

  /*
   * ========================================
   * HANDLERS
   * ========================================
   */

  const selectGroup = (
    group: Group,
  ) => {
    if (activeGroup?.id === group.id) {
      return
    }

    setSelectedDate(null)
    activityModal.close()
    closeSocialPanel()
    groupData.setError(null)
    groupData.clear()
    account.activateGroup(group)
  }

  const handleLeftGroup = (
    groupId: string,
  ) => {
    account.removeGroup(groupId)
    groupData.clear()
    setSelectedDate(null)
  }

  const openActivityModal = (
    dateKey = todayKey,
    activityId: string | null = null,
  ) => {
    setSelectedDate(null)
    activityModal.open(
      dateKey,
      activityId,
    )
  }

  const saveActivity = async (
    activity: Activity,
    photo: PhotoChange,
    extraGroupIds: string[] = [],
  ) => {
    const {
      editingDate,
      editingActivityId,
    } = activityModal

    const saved = editingActivityId
      ? await activityActions.updateActivity(
          editingDate,
          editingActivityId,
          activity,
          photo,
        )
      : await activityActions.createActivity(
          editingDate,
          activity,
          photo,
          extraGroupIds,
        )

    if (saved) {
      activityModal.close()
    }
  }

  const deleteActivity = async () => {
    const {
      editingDate,
      editingActivityId,
    } = activityModal

    if (!editingActivityId) {
      return
    }

    const deleted =
      await activityActions.deleteActivity(
        editingDate,
        editingActivityId,
      )

    if (deleted) {
      activityModal.close()
    }
  }

  /*
   * ========================================
   * PANTALLAS PREVIAS A LA APP
   * ========================================
   */

  if (account.loading) {
    return (
      <LoadingScreen message="Cargando Racha..." />
    )
  }

  if (account.error || !profile) {
    return (
      <ErrorScreen
        title="Algo salió mal"
        message={
          account.error ??
          'No pudimos cargar tu cuenta.'
        }
        actionLabel="Volver al login"
        onAction={profileActions.logout}
      />
    )
  }

  if (!profile.onboarding_completed) {
    return (
      <Suspense
        fallback={
          <LoadingScreen message="Cargando..." />
        }
      >
        <Onboarding
          onComplete={async () => {
            /*
             * Quien recién empieza no
             * necesita ver "novedades".
             */
            markWhatsNewSeen()
            setWhatsNewUnseen(false)
            setShowWhatsNew(false)

            await profileActions.completeOnboarding()
          }}
        />
      </Suspense>
    )
  }

  if (invite.code) {
    const existingInvitedGroup =
      groups.find(
        (group) =>
          group.invite_code.toUpperCase() ===
          invite.code,
      ) ?? null

    return (
      <Suspense
        fallback={
          <LoadingScreen message="Cargando..." />
        }
      >
        <InviteJoin
          inviteCode={invite.code}
          existingGroup={
            existingInvitedGroup
          }
          onReady={(group) => {
            account.addOrUpdateGroup(group)

            /*
             * Premio por invitar: anota
             * quién te invitó. La base
             * decide si corresponde
             * (cuenta nueva, sin
             * actividades...).
             */
            if (invite.ref) {
              void claimReferral(
                invite.ref,
                group.id,
              )
            }

            invite.clear()
          }}
          onCancel={invite.clear}
        />
      </Suspense>
    )
  }

  if (!activeGroup) {
    return (
      <Suspense
        fallback={
          <LoadingScreen message="Cargando..." />
        }
      >
        <GroupSetup
          userId={currentUserId}
          userName={profile.name}
          onReady={account.addOrUpdateGroup}
          onLogout={profileActions.logout}
        />
      </Suspense>
    )
  }

  if (groupData.loading) {
    return (
      <LoadingScreen
        message={`Cargando ${activeGroup.name}...`}
      />
    )
  }

  if (groupData.error) {
    return (
      <ErrorScreen
        title="No pudimos cargar tu Racha"
        message={groupData.error}
        actionLabel="Reintentar"
        onAction={() =>
          window.location.reload()
        }
      />
    )
  }

  /*
   * ========================================
   * APP
   * ========================================
   */

  return (
    <main className="min-h-screen pb-[calc(7rem+env(safe-area-inset-bottom))]">
      <PullToRefreshIndicator
        pull={pullToRefresh.pull}
        refreshing={
          pullToRefresh.refreshing
        }
      />

      <GroupHeader
        groups={groups}
        activeGroup={activeGroup}
        onSelectGroup={selectGroup}
        wildcardBalance={
          currentUserId &&
          shouldShowRewards(
            activities,
            currentUserId,
            todayKey,
            wildcardBalance,
          )
            ? wildcardBalance
            : null
        }
        onOpenWildcards={() =>
          setView('profile')
        }
      />

      {view === 'home' && (
        <MegaphoneBanner
          users={users}
          currentUserId={currentUserId}
        />
      )}


      {view === 'home' && (
        <Home
          onOpenProfile={() => setView('profile')}
          onEditActivity={(dateKey, activityId) =>
            openActivityModal(dateKey, activityId)
          }
          groupId={activeGroup.id}
          wildcardBalance={wildcardBalance}
          activities={activities}
          users={users}
          currentUserId={currentUserId}
          today={today}
          onSelectDate={setSelectedDate}
          onAddActivity={() =>
            openActivityModal(todayKey)
          }
          onReactActivity={
            activityActions.reactToActivity
          }
          socialNotifications={
            socialNotifications
          }
          socialUnreadCount={
            socialUnreadCount
          }
          socialNotificationsLoading={
            socialNotificationsLoading
          }
          onMarkSocialNotificationsRead={
            markSocialNotificationsRead
          }
        />
      )}

      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-md px-5 pt-8">
            <PageSkeleton />
          </div>
        }
      >
        {view === 'group' && (
          <Grupo
            group={activeGroup}
            activities={activities}
            users={users}
            currentUserId={currentUserId}
            today={today}
            tab={groupTab}
            onChangeTab={setGroupTab}
            challenges={
              groupChallenges.available ? (
                <ChallengesSection
                  challenges={
                    groupChallenges.challenges
                  }
                  activities={activities}
                  users={users}
                  currentUserId={
                    currentUserId
                  }
                  today={today}
                  onCreate={
                    groupChallenges.createChallenge
                  }
                  onDelete={
                    groupChallenges.deleteChallenge
                  }
                />
              ) : null
            }
          />
        )}

        {view === 'progress' &&
          currentUser && (
            <Progreso
              activities={activities}
              users={users}
              currentUser={currentUser}
              today={today}
              tab={progressTab}
              onChangeTab={changeProgressTab}
              onSelectDate={setSelectedDate}
              giftsEnabled={
                achievementClaims.available
              }
              claimedAchievements={
                achievementClaims.claimed
              }
              claimableCount={
                claimBadge
              }
              onClaimAchievement={
                claimAchievement
              }
            />
          )}

        {view === 'profile' &&
          currentUser && (
            <Perfil
              whatsNewUnseen={whatsNewUnseen}
              onOpenWhatsNew={() =>
                setShowWhatsNew(true)
              }
              currentUser={currentUser}
              profile={profile}
              email={
                session.user.email ?? ''
              }
              group={activeGroup}
              members={users}
              memberCount={users.length}
              wildcardBalance={
                wildcardBalance
              }
              consistencyRun={
                consistencyRun
              }
              consistencyAtCap={
                consistencyAtCap
              }
              activities={activities}
              onSaveWeeklyGoal={
                profileActions.updateWeeklyGoal
              }
              onLogout={
                profileActions.logout
              }
              onSaveProfile={
                profileActions.saveProfile
              }
              onGroupReady={
                account.addOrUpdateGroup
              }
              onGroupUpdated={
                account.updateGroup
              }
              onLeftGroup={handleLeftGroup}
              onMemberRemoved={
                groupData.removeMember
              }
            />
          )}
      </Suspense>

      <BottomNavigation
        view={view}
        onChangeView={changeView}
        badges={{
          progress: claimBadge,
          profile: whatsNewUnseen ? -1 : 0,
        }}
        onAddActivity={() =>
          openActivityModal(todayKey)
        }
      />

      <DayDetailModal
        dateKey={selectedDate}
        todayKey={todayKey}
        activities={activities}
        users={users}
        currentUserId={currentUserId}
        wildcardBalance={wildcardBalance}
        wildcardRecoveryDates={
          wildcardRecoveryDates
        }
        onClose={() =>
          setSelectedDate(null)
        }
        onEditActivity={
          openActivityModal
        }
        onReactActivity={
          activityActions.reactToActivity
        }
        onAddComment={
          activityActions.addComment
        }
        onDeleteComment={
          activityActions.deleteComment
        }
      />

      <ActivityModal
        open={activityModal.isOpen}
        activity={
          activityModal.editingActivity
        }
        dateKey={
          activityModal.editingDate
        }
        todayKey={todayKey}
        usesWildcard={
          activityModal.usesWildcard
        }
        wildcardBalance={wildcardBalance}
        lastActivity={
          activityModal.lastActivity
        }
        onChangeDate={activityModal.changeDate}
        customSports={customSports}
        favoriteSports={favoriteSports}
        onClose={activityModal.close}
        onSave={saveActivity}
        onDelete={deleteActivity}
        otherGroups={groups
          .filter(
            (group) =>
              group.id !== activeGroup.id,
          )
          .map((group) => ({
            id: group.id,
            name: group.name,
          }))}
      />

      {currentUserId && (
        <NotificationPrompt userId={currentUserId} />
      )}

      {showWhatsNew && (
        <WhatsNewModal
          onClose={closeWhatsNew}
        />
      )}

      {!showWhatsNew &&
        !(
          view === 'group' &&
          groupTab === 'tournament'
        ) && (
          <TurnReminderModal
            key={activeGroup.id}
            groupId={activeGroup.id}
            currentUserId={currentUserId}
            onGoToTournaments={() => {
              setGroupTab('tournament')
              setView('group')
            }}
          />
        )}

      {!showWhatsNew &&
        consistencyEarned === 0 &&
        shouldShowRecap &&
        activeGroup && (
          <WeeklyRecap
            weekStart={lastWeekStart}
            groupName={activeGroup.name}
            activities={activities}
            users={users}
            currentUserId={currentUserId}
            onClose={closeRecap}
          />
        )}

      {!showWhatsNew &&
        consistencyEarned > 0 && (
          <ConsistencyRewardModal
            count={consistencyEarned}
            onClose={
              dismissConsistencyEarned
            }
          />
        )}

      {!showWhatsNew && currentUser && (
        <MilestoneCelebration
          user={currentUser}
          groupId={activeGroup.id}
          groupName={activeGroup.name}
          activities={activities}
          today={today}
        />
      )}

      <SocialPanelsHost
        groupId={activeGroup.id}
        groupName={activeGroup.name}
        activities={activities}
        users={users}
        currentUserId={currentUserId}
        today={today}
      />
    </main>
  )
}

export default RachaApp
