import {
  useState,
} from 'react'

import { useSwipeTabs } from '../hooks/useSwipeTabs'
import Achievements from '../components/Achievements'
import PeriodSummary from '../components/PeriodSummary'
import PersonalStats from '../components/PersonalStats'
import SegmentedTabs from '../components/SegmentedTabs'
import WeightPanel from '../components/WeightPanel'
import WeeklyProgressChart from '../components/WeeklyProgressChart'
import WrappedBanner from '../components/WrappedBanner'
import YearHeatmap from '../components/YearHeatmap'

import Calendar from './Calendar'

import type {
  ClaimResult,
} from '../hooks/useAchievementClaims'

import type {
  ActivitiesByDate,
  User,
} from '../types'

export type ProgressTab =
  | 'calendar'
  | 'achievements'
  | 'stats'
  | 'weight'

type Props = {
  activities: ActivitiesByDate
  users: User[]
  currentUser: User
  today: Date
  tab: ProgressTab
  onChangeTab: (tab: ProgressTab) => void
  onSelectDate: (dateKey: string) => void

  giftsEnabled: boolean
  claimedAchievements: Set<string>
  claimableCount: number
  onClaimAchievement: (
    achievementId: string,
  ) => Promise<ClaimResult>
}

/*
 * ========================================
 * PROGRESO
 * ========================================
 *
 * Todo lo que es "cómo vengo yo":
 * calendario, logros, estadísticas y
 * peso (privado).
 */
function Progreso({
  activities,
  users,
  currentUser,
  today,
  tab,
  onChangeTab,
  onSelectDate,
  giftsEnabled,
  claimedAchievements,
  claimableCount,
  onClaimAchievement,
}: Props) {
  /*
   * Fecha fija mientras la pantalla está
   * abierta (para el gráfico).
   */
  // Números: qué bloque se ve.
  const [statsView, setStatsView] =
    useState<
      'summary' | 'chart' | 'year' | 'group'
    >('summary')

  const swipe = useSwipeTabs(['calendar', 'achievements', 'stats', 'weight'] as const, tab, onChangeTab)

  const [chartToday] = useState(
    () => new Date(),
  )

  return (
    <div {...swipe}>
      <div className="mx-auto w-full max-w-md px-5 pt-8">
        <h1 className="mb-4 text-3xl font-black text-zinc-800">
          Tu progreso
        </h1>

        <SegmentedTabs
          tabs={[
            {
              id: 'calendar',
              label: 'Calendario',
            },
            {
              id: 'achievements',
              label: 'Logros',
              badge: claimableCount,
            },
            {
              id: 'stats',
              label: 'Números',
            },
            {
              id: 'weight',
              label: 'Peso',
            },
          ]}
          active={tab}
          onChange={onChangeTab}
        />
      </div>

      {tab === 'calendar' && (
        <Calendar
          activities={activities}
          users={users}
          currentUserId={currentUser.id}
          today={today}
          onSelectDate={onSelectDate}
          onBack={() => undefined}
          embedded
        />
      )}

      {tab === 'achievements' && (
        <div className="mx-auto w-full max-w-md px-5 pt-5">
          <Achievements
            activities={activities}
            currentUserId={
              currentUser.id
            }
            giftsEnabled={giftsEnabled}
            claimed={claimedAchievements}
            onClaim={onClaimAchievement}
          />
        </div>
      )}

      {tab === 'weight' && (
        <div className="mx-auto w-full max-w-md px-5 pt-5">
          <WeightPanel
            userId={currentUser.id}
            today={chartToday}
          />
        </div>
      )}

      {tab === 'stats' && (
        <div className="mx-auto w-full max-w-md px-5 pt-5">
          {/* Solo en diciembre y enero. */}
          <WrappedBanner
            today={chartToday}
            place="home"
            slim
          />

          {/*
            * Un bloque por vez: menos datos
            * juntos en pantalla.
            */}
          <div className="mb-4">
            <SegmentedTabs
              grid
              tabs={[
                { id: 'summary', label: 'Resumen' },
                { id: 'chart', label: 'Gráfico' },
                { id: 'year', label: 'Año' },
                { id: 'group', label: 'Grupo' },
              ]}
              active={statsView}
              onChange={setStatsView}
            />
          </div>

          {statsView === 'summary' && (
            <PersonalStats
              activities={activities}
              userId={currentUser.id}
            />
          )}

          {statsView === 'chart' && (
            <WeeklyProgressChart
              activities={activities}
              user={currentUser}
              today={chartToday}
            />
          )}

          {statsView === 'year' && (
            <YearHeatmap
              activities={activities}
              userId={currentUser.id}
              today={chartToday}
            />
          )}

          {statsView === 'group' && (
            <PeriodSummary
              activities={activities}
              users={users}
              currentUserId={
                currentUser.id
              }
              today={today}
            />
          )}
        </div>
      )}
    </div>
  )
}

export default Progreso
