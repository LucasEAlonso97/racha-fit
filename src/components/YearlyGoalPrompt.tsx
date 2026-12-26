import { useEffect, useState } from 'react'

import { ChevronRight } from 'lucide-react'

import {
  getGoalYear,
  isGoalSeason,
  loadYearlyGoal,
} from '../lib/yearlyGoals'

type Props = {
  userId: string
  onOpen: () => void
}

/*
 * Fin de diciembre y enero: si todavía no
 * escribiste tu propósito, una tira finita
 * en Inicio que lleva a Perfil.
 */
function YearlyGoalPrompt({ userId, onOpen }: Props) {
  const [missing, setMissing] = useState(false)
  const season = isGoalSeason()

  useEffect(() => {
    if (!season) return

    let alive = true

    loadYearlyGoal(userId, userId).then((result) => {
      if (alive) setMissing(result === null)
    })

    return () => {
      alive = false
    }
  }, [userId, season])

  if (!season || !missing) {
    return null
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className="mb-4 flex w-full items-center gap-2 rounded-2xl bg-orange-50 px-4 py-3 text-left text-sm font-bold text-orange-800 transition active:scale-[0.98]"
    >
      <span aria-hidden="true">✍️</span>
      <span className="min-w-0 flex-1">
        Escribí tu propósito {getGoalYear()}
      </span>
      <ChevronRight size={18} aria-hidden="true" />
    </button>
  )
}

export default YearlyGoalPrompt
