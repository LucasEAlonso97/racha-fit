import {
  useEffect,
  useState,
} from 'react'

import { LoaderCircle, Pencil, X } from 'lucide-react'

import PetArt, { type PetSpecies } from './PetArt'

import {
  getPetMessage,
  getPetMood,
  getPetStage,
  loadGroupPet,
  MOOD_LABEL,
  PET_INFO,
  PET_SPECIES,
  saveGroupPet,
  type GroupPet,
} from '../../lib/groupPet'

import { celebrate } from '../../lib/celebrate'
import { useBackToClose } from '../../hooks/useBackToClose'

import type { ActivitiesByDate, User } from '../../types'

type Props = {
  groupId: string
  activities: ActivitiesByDate
  users: User[]
  today: Date
}

/*
 * ========================================
 * MASCOTA DEL GRUPO (INICIO › SEMANA)
 * ========================================
 *
 * Crece con cada día que alguien se mueve
 * y cambia de ánimo según cómo viene el
 * grupo. Tocándola te habla.
 */
function GroupPetCard({
  groupId,
  activities,
  users,
  today,
}: Props) {
  // undefined = cargando
  const [pet, setPet] = useState<
    GroupPet | null | 'unavailable' | undefined
  >(undefined)

  const [talking, setTalking] = useState(false)
  const [picking, setPicking] = useState(false)

  useEffect(() => {
    let alive = true

    loadGroupPet(groupId).then((result) => {
      if (alive) setPet(result)
    })

    return () => {
      alive = false
    }
  }, [groupId])

  /*
   * ¿Creció desde la última vez que lo
   * viste? Festejo.
   */
  const stageInfo =
    pet && pet !== 'unavailable'
      ? getPetStage(pet.progress)
      : null

  const stageIndex = stageInfo?.index ?? -1
  const petName =
    pet && pet !== 'unavailable' ? pet.name : ''

  useEffect(() => {
    if (stageIndex < 0) {
      return
    }

    const key = `racha-pet-stage-${groupId}`

    try {
      const seen = Number(localStorage.getItem(key) ?? '-1')

      if (seen >= 0 && stageIndex > seen) {
        celebrate('🎉', `¡${petName} creció!`)
      }

      localStorage.setItem(key, String(stageIndex))
    } catch {
      // Sin almacenamiento: sin festejo.
    }
  }, [groupId, petName, stageIndex])

  if (pet === undefined || pet === 'unavailable') {
    return null
  }

  if (pet === null) {
    return (
      <>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="mb-5 flex w-full items-center gap-4 rounded-[24px] bg-white p-4 text-left shadow-sm transition active:scale-[0.99]"
        >
          <div className="flex -space-x-6" aria-hidden="true">
            {PET_SPECIES.slice(0, 3).map((species) => (
              <PetArt
                key={species}
                species={species}
                stage="baby"
                mood="happy"
                size={56}
              />
            ))}
          </div>
          <div className="min-w-0">
            <p className="font-black text-zinc-800">
              Elegí la mascota del grupo
            </p>
            <p className="text-sm text-zinc-500">
              Crece cuando el grupo se mueve.
            </p>
          </div>
        </button>

        {picking && (
          <PetPicker
            groupId={groupId}
            onClose={() => setPicking(false)}
            onSaved={(saved) => {
              setPet(saved)
              setPicking(false)
              celebrate(PET_INFO[saved.species].emoji, `¡Bienvenido, ${saved.name}!`)
            }}
          />
        )}
      </>
    )
  }

  const mood = getPetMood(activities, users, today)
  const stage = stageInfo!
  const info = PET_INFO[pet.species]

  return (
    <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`${pet.name}: tocá para que te hable`}
          onClick={() => setTalking((open) => !open)}
          className="shrink-0 transition active:scale-95"
        >
          <PetArt
            species={pet.species}
            stage={stage.stage}
            mood={mood}
            size={92}
            fit
            title={`${pet.name}, ${info.what}`}
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-lg font-black text-zinc-800">
                {pet.name}
              </p>
              <p className="text-xs font-semibold text-zinc-500">
                {stage.label} · {MOOD_LABEL[mood]}
              </p>
            </div>

            <button
              type="button"
              aria-label="Cambiar mascota"
              onClick={() => setPicking(true)}
              className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-zinc-400 transition active:bg-zinc-100"
            >
              <Pencil size={16} />
            </button>
          </div>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-400 to-violet-500 transition-all duration-700"
              style={{ width: `${stage.percent}%` }}
            />
          </div>

          <p className="mt-1 text-xs text-zinc-500">
            {stage.next
              ? `Faltan ${stage.toNext} ${stage.toNext === 1 ? 'entrenamiento' : 'entrenamientos'} del grupo para que crezca`
              : '¡Ya es adulto! 💪'}
          </p>
        </div>
      </div>

      {talking && (
        <p className="relative mt-3 rounded-2xl bg-violet-50 px-4 py-3 text-sm font-semibold text-zinc-700">
          <span className="absolute -top-2 left-12 h-4 w-4 rotate-45 bg-violet-50" aria-hidden="true" />
          <span className="relative">
            {getPetMessage(pet.species, mood)}
          </span>
        </p>
      )}

      {picking && (
        <PetPicker
          groupId={groupId}
          current={pet}
          onClose={() => setPicking(false)}
          onSaved={(saved) => {
            setPet({ ...saved, progress: pet.progress })
            setPicking(false)
          }}
        />
      )}
    </section>
  )
}

/*
 * ========================================
 * ELEGIR MASCOTA
 * ========================================
 */

function PetPicker({
  groupId,
  current,
  onClose,
  onSaved,
}: {
  groupId: string
  current?: GroupPet
  onClose: () => void
  onSaved: (pet: GroupPet) => void
}) {
  useBackToClose(true, onClose)

  const [species, setSpecies] = useState<PetSpecies>(
    current?.species ?? 'saturnino',
  )
  const [name, setName] = useState(
    current?.name ?? PET_INFO[current?.species ?? 'saturnino'].name,
  )
  const [touchedName, setTouchedName] = useState(Boolean(current))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function choose(next: PetSpecies) {
    setSpecies(next)

    // Si no escribió un nombre propio, usamos el del animal.
    if (!touchedName) {
      setName(PET_INFO[next].name)
    }
  }

  async function save() {
    const finalName = name.trim()

    if (!finalName) {
      setError('Ponele un nombre.')
      return
    }

    setSaving(true)
    setError('')

    const problem = await saveGroupPet(groupId, species, finalName)

    setSaving(false)

    if (problem) {
      setError(problem)
      return
    }

    onSaved({
      species,
      name: finalName,
      progress: current?.progress ?? 0,
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Elegir la mascota del grupo"
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-[32px] bg-white p-5 pb-8 sm:rounded-[32px]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-zinc-800">
            Mascota del grupo
          </h2>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-600"
          >
            <X size={20} />
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label="Animal"
          className="mt-4 grid grid-cols-2 gap-3"
        >
          {PET_SPECIES.map((option) => {
            const selected = option === species

            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => choose(option)}
                className={`flex flex-col items-center rounded-3xl p-2 pb-3 transition ${
                  selected
                    ? 'bg-violet-50 ring-2 ring-violet-500'
                    : 'bg-zinc-50'
                }`}
              >
                <PetArt
                  species={option}
                  stage="adult"
                  mood={selected ? 'ecstatic' : 'happy'}
                  size={104}
                />
                <span className="font-black text-zinc-800">
                  {PET_INFO[option].name}
                </span>
                <span className="text-xs font-semibold text-zinc-500">
                  {PET_INFO[option].what}
                </span>
              </button>
            )
          })}
        </div>

        <label className="mt-4 block">
          <span className="text-sm font-bold text-zinc-600">
            Nombre
          </span>
          <input
            type="text"
            value={name}
            maxLength={20}
            onChange={(event) => {
              setName(event.target.value)
              setTouchedName(true)
            }}
            className="mt-1 h-12 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 text-base font-bold text-zinc-800 outline-none focus:border-violet-400"
          />
        </label>

        {error && (
          <p className="mt-2 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 py-4 font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {saving && <LoaderCircle size={18} className="animate-spin" />}
          {current ? 'Guardar' : 'Elegir'}
        </button>
      </div>
    </div>
  )
}

export default GroupPetCard
