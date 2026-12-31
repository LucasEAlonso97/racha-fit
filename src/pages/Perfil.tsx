import {
  lazy,
  Suspense,
  useEffect,
  useState,
} from 'react'

import { useSwipeTabs } from '../hooks/useSwipeTabs'
import {
  Camera,
  Check,
  Copy,
  Flame,
  LoaderCircle,
  BarChart3,
  LogOut,
  MessageCircleHeart,
  Sparkles,
  Mail,
  Pencil,
  Plus,
  Settings,
  Share2,
  ChevronRight,
  Target,
  X,
} from 'lucide-react'

import AddGroupModal from '../components/AddGroupModal'
import GroupManagementModal from '../components/GroupManagementModal'
import NotificationSettings from '../components/NotificationSettings'
import UserAvatar from '../components/UserAvatar'
import ConsistencyProgress from '../components/ConsistencyProgress'
import FeedbackModal from '../components/FeedbackModal'
import InfoTip from '../components/InfoTip'
import { shouldShowRewards } from '../utils/rewards'
import { formatDateKey } from '../utils/date'
import ThemePicker from '../components/ThemePicker'
import PauseSettings from '../components/PauseSettings'
import YearlyGoalCard from '../components/YearlyGoalCard'
import { useRememberedState } from '../hooks/useRememberedState'
import SegmentedTabs from '../components/SegmentedTabs'
import { buildInviteLink } from '../lib/pendingInvite'

type ProfileTab =
  | 'me'
  | 'goal'
  | 'account'

import {
  useIsAdmin,
} from '../hooks/useIsAdmin'

import {
  retryImport,
} from '../lib/appVersion'

/*
 * El panel solo lo abre el admin: se baja
 * recién cuando lo abre.
 */
const AdminPanel = lazy(() =>
  retryImport(
    () => import('../components/AdminPanel'),
  ),
)

import type {
  ActivitiesByDate,
  Group,
  Profile,
  User,
} from '../types'


// Pestañas por las que se puede deslizar.
const PROFILE_SWIPE_TABS = ['me', 'goal', 'account'] as const

type Props = {
  whatsNewUnseen: boolean
  onOpenWhatsNew: () => void
  currentUser: User
  profile: Profile
  email: string

  group: Group
  members: User[]
  memberCount: number

  wildcardBalance:
    number | null

  consistencyRun:
    number | null

  consistencyAtCap: boolean

  activities:
    ActivitiesByDate

  onLogout: () => void

  onSaveProfile: (
    name: string,
    avatarUrl: string | null,
    avatarFile: File | null,
  ) => Promise<boolean>

  onSaveWeeklyGoal: (
    weeklyGoal: number,
  ) => Promise<boolean>

  onGroupReady: (
    group: Group,
  ) => void

  onGroupUpdated: (
    group: Group,
  ) => void

  onLeftGroup: (
    groupId: string,
  ) => void

  onMemberRemoved: (
    userId: string,
  ) => void
}

const avatarOptions = [
  {
    id: 'bob',
    label: 'Bob mamado',
    value: '/bob-gym.jpg',
  },
  {
    id: 'bunny',
    label: 'Conejito',
    value: '/bunny-gym.jpg',
  },
  {
    id: 'initial',
    label: 'Inicial',
    value: null,
  },
]

const weeklyGoalOptions = [
  2,
  3,
  4,
  5,
  6,
  7,
]

function Perfil({
  whatsNewUnseen,
  onOpenWhatsNew,
  currentUser,
  profile,
  email,
  group,
  members,
  memberCount,
  wildcardBalance,
  consistencyRun,
  consistencyAtCap,
  activities,
  onLogout,
  onSaveProfile,
  onSaveWeeklyGoal,
  onGroupReady,
  onGroupUpdated,
  onLeftGroup,
  onMemberRemoved,
}: Props) {
  /*
   * Sugerencias y panel de admin.
   */
  const [feedbackOpen, setFeedbackOpen] =
    useState(false)

  // Comodines recién después de la primera semana.
  const showRewards = shouldShowRewards(
    activities,
    currentUser.id,
    formatDateKey(new Date()),
    wildcardBalance,
  )

  const [profileTab, setProfileTab] =
    useRememberedState<ProfileTab>('profile', 'me', [
      'me',
      'goal',
      'account',
    ])

  const [adminOpen, setAdminOpen] =
    useState(false)

  const [adminUnread, setAdminUnread] =
    useState(0)

  const isAdmin = useIsAdmin(
    currentUser.id,
  )

  /*
   * ========================================
   * PERFIL
   * ========================================
   */

  const [
    editing,
    setEditing,
  ] =
    useState(
      false,
    )

  const [
    name,
    setName,
  ] =
    useState(
      profile.name,
    )

  const [
    avatarUrl,
    setAvatarUrl,
  ] =
    useState<
      string | null
    >(
      profile.avatar_url,
    )

  const [
    avatarFile,
    setAvatarFile,
  ] =
    useState<
      File | null
    >(
      null,
    )

  const [
    avatarPreview,
    setAvatarPreview,
  ] =
    useState<
      string | null
    >(
      null,
    )

  const [
    saving,
    setSaving,
  ] =
    useState(
      false,
    )

  const [
    saved,
    setSaved,
  ] =
    useState(
      false,
    )

  const [
    fileError,
    setFileError,
  ] =
    useState<
      string | null
    >(
      null,
    )

  /*
   * ========================================
   * OBJETIVO SEMANAL
   * ========================================
   */

  const [
    weeklyGoal,
    setWeeklyGoal,
  ] =
    useState(
      currentUser.weeklyGoal ??
        4,
    )

  const [
    weeklyGoalSaving,
    setWeeklyGoalSaving,
  ] =
    useState(
      false,
    )

  const [
    weeklyGoalSaved,
    setWeeklyGoalSaved,
  ] =
    useState(
      false,
    )

  /*
   * ========================================
   * ESTADÍSTICAS
   * ========================================
   */

  /*
   * ========================================
   * MODALES DE GRUPO
   * ========================================
   */

  const [
    groupModalOpen,
    setGroupModalOpen,
  ] =
    useState(
      false,
    )

  const [
    groupManagementOpen,
    setGroupManagementOpen,
  ] =
    useState(
      false,
    )

  /*
   * ========================================
   * SINCRONIZAR PERFIL
   * ========================================
   */

  useEffect(() => {
    setName(
      profile.name,
    )

    setAvatarUrl(
      profile.avatar_url,
    )
  }, [
    profile,
  ])

  /*
   * ========================================
   * SINCRONIZAR OBJETIVO
   * ========================================
   */

  useEffect(() => {
    setWeeklyGoal(
      currentUser.weeklyGoal ??
        4,
    )

    setWeeklyGoalSaved(
      false,
    )
  }, [
    currentUser.weeklyGoal,
    group.id,
  ])

  /*
   * ========================================
   * LIMPIAR PREVIEW AVATAR
   * ========================================
   */

  useEffect(() => {
    return () => {
      if (
        avatarPreview
      ) {
        URL.revokeObjectURL(
          avatarPreview,
        )
      }
    }
  }, [
    avatarPreview,
  ])

  const clearPendingFile =
    () => {
      if (
        avatarPreview
      ) {
        URL.revokeObjectURL(
          avatarPreview,
        )
      }

      setAvatarPreview(
        null,
      )

      setAvatarFile(
        null,
      )
    }

  /*
   * ========================================
   * COPIAR CÓDIGO
   * ========================================
   */

  const [codeCopied, setCodeCopied] =
    useState(false)

  const [linkCopied, setLinkCopied] =
    useState(false)

  /*
   * Invitar: el menú de compartir del celu
   * (WhatsApp, etc.) con el link directo.
   * Si no hay, se copia el link.
   */
  const shareInvite =
    async () => {
      const link = buildInviteLink(
        group.invite_code,
        currentUser.id,
      )

      try {
        if (navigator.share) {
          await navigator.share({
            title: 'Racha',
            text: `Sumate a "${group.name}" en Racha 💪`,
            url: link,
          })

          return
        }

        await navigator.clipboard.writeText(link)
        setLinkCopied(true)
        window.setTimeout(() => setLinkCopied(false), 1800)
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === 'AbortError'
        ) {
          return
        }

        console.error('No se pudo compartir:', error)
      }
    }

  const copyInviteCode =
    async () => {
      try {
        await navigator.clipboard.writeText(
          group.invite_code,
        )

        setCodeCopied(true)
        window.setTimeout(() => setCodeCopied(false), 1800)
      } catch (
        error
      ) {
        console.error(
          'No se pudo copiar el código:',
          error,
        )
      }
    }

  /*
   * ========================================
   * CANCELAR EDICIÓN
   * ========================================
   */

  const cancelEditing =
    () => {
      clearPendingFile()

      setName(
        profile.name,
      )

      setAvatarUrl(
        profile.avatar_url,
      )

      setFileError(
        null,
      )

      setEditing(
        false,
      )
    }

  /*
   * ========================================
   * AVATAR PREDEFINIDO
   * ========================================
   */

  const selectAvatar = (
    value:
      string | null,
  ) => {
    clearPendingFile()

    setAvatarUrl(
      value,
    )

    setFileError(
      null,
    )
  }

  /*
   * ========================================
   * SUBIR AVATAR
   * ========================================
   */

  const handleAvatarFile = (
    event:
      React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file =
      event.target.files?.[
        0
      ]

    if (
      !file
    ) {
      return
    }

    setFileError(
      null,
    )

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (
      !allowedTypes.includes(
        file.type,
      )
    ) {
      setFileError(
        'Usá una imagen JPG, PNG o WEBP.',
      )

      event.target.value =
        ''

      return
    }

    const maxSize =
      5 *
      1024 *
      1024

    if (
      file.size >
      maxSize
    ) {
      setFileError(
        'La imagen no puede pesar más de 5 MB.',
      )

      event.target.value =
        ''

      return
    }

    clearPendingFile()

    const preview =
      URL.createObjectURL(
        file,
      )

    setAvatarFile(
      file,
    )

    setAvatarPreview(
      preview,
    )

    event.target.value =
      ''
  }

  /*
   * ========================================
   * GUARDAR PERFIL
   * ========================================
   */

  const saveProfile =
    async () => {
      const cleanName =
        name.trim()

      if (
        !cleanName
      ) {
        return
      }

      setSaving(
        true,
      )

      setSaved(
        false,
      )

      const success =
        await onSaveProfile(
          cleanName,
          avatarUrl,
          avatarFile,
        )

      setSaving(
        false,
      )

      if (
        !success
      ) {
        return
      }

      clearPendingFile()

      setEditing(
        false,
      )

      setSaved(
        true,
      )

      window.setTimeout(
        () => {
          setSaved(
            false,
          )
        },
        2500,
      )
    }

  /*
   * ========================================
   * GUARDAR OBJETIVO SEMANAL
   * ========================================
   */

  const saveWeeklyGoal =
    async () => {
      if (
        weeklyGoal ===
        currentUser.weeklyGoal
      ) {
        return
      }

      setWeeklyGoalSaving(
        true,
      )

      setWeeklyGoalSaved(
        false,
      )

      const success =
        await onSaveWeeklyGoal(
          weeklyGoal,
        )

      setWeeklyGoalSaving(
        false,
      )

      if (
        !success
      ) {
        return
      }

      setWeeklyGoalSaved(
        true,
      )

      window.setTimeout(
        () => {
          setWeeklyGoalSaved(
            false,
          )
        },
        2500,
      )
    }

  /*
   * ========================================
   * PREVIEW USUARIO
   * ========================================
   */

  const previewUser:
    User = {
      ...currentUser,

      name:
        name.trim() ||
        currentUser.name,

      avatar:
        avatarPreview ??
        avatarUrl,

      fallback:
        (
          name.trim() ||
          currentUser.name
        )
          .charAt(
            0,
          )
          .toUpperCase() ||
        '?',
    }

  const goalChanged =
    weeklyGoal !==
    currentUser.weeklyGoal

  /*
   * ========================================
   * UI
   * ========================================
   */

  /*
   * Pestaña elegida: cada sección del
   * perfil vive en la suya.
   */
  const swipe = useSwipeTabs(PROFILE_SWIPE_TABS, profileTab, setProfileTab)

  return (
    <div {...swipe} className="mx-auto w-full max-w-md px-5 pt-8">
      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}

      <header className="mb-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-black text-zinc-800">
              Perfil
            </h1>
          </div>

          {profileTab !== 'me' ? null : !editing ? (
            <button
              aria-label="Editar perfil"
              type="button"
              onClick={() =>
                setEditing(
                  true,
                )
              }
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600"
            >
              <Pencil
                size={
                  19
                }
              />
            </button>
          ) : (
            <button
              aria-label="Cancelar edición"
              type="button"
              onClick={
                cancelEditing
              }
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500"
            >
              <X
                size={
                  19
                }
              />
            </button>
          )}
        </div>
      </header>

      <div className="mb-5">
        <SegmentedTabs
          tabs={[
            { id: 'me', label: 'Yo' },
            { id: 'goal', label: 'Meta' },
            { id: 'account', label: 'Cuenta' },
          ]}
          active={profileTab}
          onChange={setProfileTab}
        />
      </div>

      {profileTab === 'me' && (
      <>
      {/* ================================= */}
      {/* PERFIL */}
      {/* ================================= */}

      <section className="mb-5 rounded-[30px] bg-gradient-to-br from-violet-100 to-pink-50 p-6 text-center shadow-sm">
        <div className="mx-auto w-fit">
          <div className="scale-125">
            <UserAvatar
              user={
                editing
                  ? previewUser
                  : currentUser
              }
              size="lg"
            />
          </div>
        </div>

        {editing ? (
          <div className="mt-6">
            <label className="mb-2 block text-left text-xs font-bold tracking-wider text-zinc-500">
              TU NOMBRE
            </label>

            <input
              type="text"
              value={
                name
              }
              onChange={(
                event,
              ) =>
                setName(
                  event
                    .target
                    .value,
                )
              }
              maxLength={
                40
              }
              className="w-full rounded-2xl border border-white bg-white/80 px-4 py-3 text-center text-xl font-black text-zinc-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />
          </div>
        ) : (
          <h2 className="mt-5 text-2xl font-black text-zinc-800">
            {
              currentUser.name
            }
          </h2>
        )}

        <div className="mt-3 flex items-center justify-center gap-2 text-sm text-zinc-500">
          <Mail
            size={
              15
            }
          />

          {
            email
          }
        </div>

        <div className="mx-auto mt-4 w-fit rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-violet-600">
          🔥 Miembro de Racha
        </div>
      </section>

      </>
      )}

      {profileTab === 'goal' && (
      <>
      {/* ================================= */}
      {/* OBJETIVO SEMANAL */}
      {/* ================================= */}

      <section className="mb-4 overflow-hidden rounded-[24px] bg-white shadow-sm">
        <div className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold tracking-wider text-violet-500">
                TU OBJETIVO
              </p>

              <h2 className="mt-1 flex items-center gap-1 text-lg font-black leading-tight text-zinc-800">
                Días por semana
                <InfoTip
                  text={`Tu meta en ${group.name}. En cada grupo podés tener una distinta.`}
                />
              </h2>
            </div>

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
              <Target
                size={
                  23
                }
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-6 gap-2">
            {weeklyGoalOptions.map(
              (
                goal,
              ) => {
                const selected =
                  weeklyGoal ===
                  goal

                return (
                  <button
                    key={
                      goal
                    }
                    type="button"
                    onClick={() => {
                      setWeeklyGoal(
                        goal,
                      )

                      setWeeklyGoalSaved(
                        false,
                      )
                    }}
                    className={`relative flex h-12 items-center justify-center rounded-2xl text-base font-bold transition active:scale-95 ${
                      selected
                        ? 'bg-violet-500 text-white shadow-md shadow-violet-100'
                        : 'bg-zinc-50 text-zinc-500'
                    }`}
                  >
                    {
                      goal
                    }

                    {goal ===
                      4 && (
                      <span className="absolute -top-2 rounded-full bg-amber-100 px-1.5 py-0.5 text-xs font-bold text-amber-700">
                        ★
                      </span>
                    )}
                  </button>
                )
              },
            )}
          </div>

          <div className="mt-5 rounded-2xl bg-violet-50 p-4">
            <p className="text-lg font-black text-violet-700">
              {
                weeklyGoal
              }{' '}
              {weeklyGoal ===
              1
                ? 'día'
                : 'días'}{' '}
              por semana
            </p>

          </div>

          {goalChanged ? (
            <button
              type="button"
              onClick={() =>
                void saveWeeklyGoal()
              }
              disabled={
                weeklyGoalSaving
              }
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 py-3.5 font-bold text-white shadow-lg shadow-violet-100 transition active:scale-[0.98] disabled:opacity-60"
            >
              {weeklyGoalSaving ? (
                <>
                  <LoaderCircle
                    size={
                      18
                    }
                    className="animate-spin"
                  />

                  Guardando...
                </>
              ) : (
                <>
                  <Check
                    size={
                      18
                    }
                  />

                  Guardar objetivo
                </>
              )}
            </button>
          ) : (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-green-50 py-3 text-sm font-bold text-green-600">
              <Check
                size={
                  16
                }
              />

              {weeklyGoalSaved
                ? 'Objetivo actualizado'
                : 'Objetivo actual'}
            </div>
          )}
        </div>

      </section>

      </>
      )}

      {/* Propósito del año */}
      {profileTab === 'me' && (
        <YearlyGoalCard
          userId={currentUser.id}
          currentUserId={currentUser.id}
        />
      )}

      {/* Modo pausa: vacaciones o lesión */}
      {profileTab === 'goal' && (
        <PauseSettings userId={currentUser.id} />
      )}

      {profileTab === 'me' && showRewards && (
      <>
      {/* ================================= */}
      {/* COMODINES */}
      {/* ================================= */}

      <section className="mb-4 overflow-hidden rounded-[24px] bg-white shadow-sm">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
              🃏
            </div>

            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-xs font-bold tracking-wider text-amber-600">
                COMODINES
                <InfoTip
                  text="Si entrenaste y te olvidaste de cargarlo, recuperás un día de la última semana. Se suman 2 por mes (hasta 3), y hasta 6 con premios."
                />
              </p>

              <div className="mt-1 flex items-end gap-2">
                <span className="text-2xl font-black leading-none text-zinc-800">
                  {wildcardBalance ??
                    '—'}
                </span>

                <span className="text-sm font-bold text-zinc-500">
                  {wildcardBalance ===
                  1
                    ? 'disponible'
                    : 'disponibles'}
                </span>
              </div>
            </div>
          </div>

        </div>

        <ConsistencyProgress
          run={consistencyRun}
          atCap={consistencyAtCap}
          user={currentUser}
          activities={activities}
        />
      </section>




      </>
      )}

      {profileTab === 'me' && (
      <>
      {/* ================================= */}
      {/* AVATAR */}
      {/* ================================= */}

      {editing && (
        <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
          <p className="text-xs font-bold tracking-wider text-zinc-500">
            ELEGÍ TU DIBU
          </p>

          <h2 className="mt-1 text-lg font-black text-zinc-800">
            Tu avatar
          </h2>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {avatarOptions.map(
              (
                option,
              ) => {
                const selected =
                  !avatarFile &&
                  avatarUrl ===
                    option.value

                const optionUser:
                  User = {
                    ...currentUser,

                    name:
                      name.trim() ||
                      currentUser.name,

                    avatar:
                      option.value,

                    fallback:
                      (
                        name.trim() ||
                        currentUser.name
                      )
                        .charAt(
                          0,
                        )
                        .toUpperCase() ||
                      '?',
                  }

                return (
                  <button
                    key={
                      option.id
                    }
                    type="button"
                    onClick={() =>
                      selectAvatar(
                        option.value,
                      )
                    }
                    className={`relative rounded-2xl border p-3 transition ${
                      selected
                        ? 'border-violet-500 bg-violet-50 ring-2 ring-violet-100'
                        : 'border-zinc-100 bg-zinc-50'
                    }`}
                  >
                    {selected && (
                      <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-violet-500 text-white">
                        <Check
                          size={
                            12
                          }
                          strokeWidth={
                            3
                          }
                        />
                      </div>
                    )}

                    <div className="mx-auto w-fit">
                      <UserAvatar
                        user={
                          optionUser
                        }
                        size="lg"
                      />
                    </div>

                    <p className="mt-2 text-xs font-bold text-zinc-600">
                      {
                        option.label
                      }
                    </p>
                  </button>
                )
              },
            )}
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-100" />

            <span className="text-xs font-bold text-zinc-500">
              O
            </span>

            <div className="h-px flex-1 bg-zinc-100" />
          </div>

          <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50 py-4 font-bold text-violet-600 transition hover:bg-violet-100">
            <Camera
              size={
                20
              }
            />

            Subir mi propio dibu

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={
                handleAvatarFile
              }
              className="hidden"
            />
          </label>

          {avatarFile && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-green-50 p-3">
              <UserAvatar
                user={
                  previewUser
                }
                size="md"
              />

              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-bold text-green-700">
                  {
                    avatarFile.name
                  }
                </p>

                <p className="text-xs text-green-600">
                  Listo para subir
                </p>
              </div>

              <Check
                size={
                  18
                }
                className="text-green-600"
              />
            </div>
          )}

          {fileError && (
            <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-500">
              {
                fileError
              }
            </div>
          )}

          <button
            type="button"
            onClick={
              saveProfile
            }
            disabled={
              saving ||
              !name.trim()
            }
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 py-4 font-bold text-white shadow-lg shadow-violet-200 transition active:scale-[0.98] disabled:opacity-50"
          >
            {saving ? (
              <>
                <LoaderCircle
                  size={
                    20
                  }
                  className="animate-spin"
                />

                Guardando...
              </>
            ) : (
              'Guardar perfil 🔥'
            )}
          </button>
        </section>
      )}

      {saved && (
        <div className="mb-5 rounded-2xl bg-green-50 px-4 py-3 text-center text-sm font-bold text-green-600">
          ✓ Perfil actualizado
        </div>
      )}

      </>
      )}

      {profileTab === 'account' && (
      <>
      {/* ================================= */}
      {/* TU GRUPO (compacto) */}
      {/* ================================= */}

      <section className="mb-4 rounded-[24px] bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Flame size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate font-bold text-zinc-800">
              {group.name}
            </h3>

            <button
              type="button"
              onClick={() => void copyInviteCode()}
              aria-label={`Copiar código ${group.invite_code}`}
              className="mt-0.5 flex max-w-full items-center gap-1 text-left text-xs text-zinc-500"
            >
              <span className="shrink-0">
                {'Código '}
                <span className="font-bold tracking-wider text-zinc-700">
                  {group.invite_code}
                </span>
              </span>
              {codeCopied ? (
                <Check size={12} className="shrink-0 text-green-600" />
              ) : (
                <Copy size={12} className="shrink-0" />
              )}
              <span className="min-w-0 truncate">
                {' · '}{memberCount}{' '}
                {memberCount === 1 ? 'integrante' : 'integrantes'}
              </span>
            </button>
          </div>

          <button
            type="button"
            aria-label="Administrar grupo"
            onClick={() => setGroupManagementOpen(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-zinc-500 transition active:bg-zinc-100"
          >
            <Settings size={19} />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void shareInvite()}
            className="flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-violet-500 text-sm font-bold text-white transition active:scale-[0.98]"
          >
            <Share2 size={16} />
            {linkCopied ? 'Link copiado' : 'Invitar'}
          </button>

          <button
            type="button"
            onClick={() => setGroupModalOpen(true)}
            className="flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-violet-100 text-sm font-bold text-violet-600 transition active:scale-[0.98]"
          >
            <Plus size={16} />
            Otro grupo
          </button>
        </div>
      </section>

      {/* ================================= */}
      {/* CUENTA: renglones */}
      {/* ================================= */}

      <section className="rounded-[24px] bg-white px-4 py-1 shadow-sm">
        <ThemePicker />

        <NotificationSettings
          userId={
            currentUser.id
          }
        />

        <button
          type="button"
          onClick={() =>
            setFeedbackOpen(true)
          }
          className="flex min-h-14 w-full items-center gap-3 border-t border-zinc-100 py-2 text-left font-bold text-zinc-800"
        >
          <MessageCircleHeart size={18} className="shrink-0 text-violet-500" />
          <span className="flex-1">Sugerir o reportar algo</span>
          <ChevronRight size={18} className="shrink-0 text-zinc-400" />
        </button>

        <button
          type="button"
          onClick={onOpenWhatsNew}
          className="flex min-h-14 w-full items-center gap-3 border-t border-zinc-100 py-2 text-left font-bold text-zinc-800"
        >
          <Sparkles size={18} className="shrink-0 text-violet-500" />
          <span className="flex-1">Qué hay de nuevo</span>
          {whatsNewUnseen && (
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
          )}
          <ChevronRight size={18} className="shrink-0 text-zinc-400" />
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() =>
              setAdminOpen(true)
            }
            className="flex min-h-14 w-full items-center gap-3 border-t border-zinc-100 py-2 text-left font-bold text-zinc-800"
          >
            <BarChart3 size={18} className="shrink-0 text-violet-500" />
            <span className="flex-1">Panel de admin</span>
            {adminUnread > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-xs font-bold text-white">
                {adminUnread}
              </span>
            )}
            <ChevronRight size={18} className="shrink-0 text-zinc-400" />
          </button>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-14 w-full items-center gap-3 border-t border-zinc-100 py-2 text-left font-bold text-red-500"
        >
          <LogOut size={18} className="shrink-0" />
          <span className="flex-1">Cerrar sesión</span>
        </button>
      </section>

      {feedbackOpen && (
        <FeedbackModal
          onClose={() =>
            setFeedbackOpen(false)
          }
        />
      )}

      {adminOpen && (
        <Suspense fallback={null}>
          <AdminPanel
            onClose={() =>
              setAdminOpen(false)
            }
            onUnreadChange={
              setAdminUnread
            }
          />
        </Suspense>
      )}

      <p className="mt-6 text-center text-xs font-semibold text-zinc-400">
        Racha · Un día más cuenta 🏋️‍♀️
      </p>

      <p className="mt-1 text-center text-xs font-semibold text-zinc-400">
        Versión {__APP_VERSION__}
      </p>

      </>
      )}

      {/* ================================= */}
      {/* MODALES */}
      {/* ================================= */}

      <AddGroupModal
        open={
          groupModalOpen
        }
        userId={
          currentUser.id
        }
        onClose={() =>
          setGroupModalOpen(
            false,
          )
        }
        onReady={
          onGroupReady
        }
      />

      <GroupManagementModal
        open={
          groupManagementOpen
        }
        group={
          group
        }
        members={
          members
        }
        currentUserId={
          currentUser.id
        }
        onClose={() =>
          setGroupManagementOpen(
            false,
          )
        }
        onGroupUpdated={
          onGroupUpdated
        }
        onLeftGroup={
          onLeftGroup
        }
        onMemberRemoved={
          onMemberRemoved
        }
      />
    </div>
  )
}

export default Perfil