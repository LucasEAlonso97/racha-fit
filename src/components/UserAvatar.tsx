import {
  useEffect,
  useState,
} from 'react'

import {
  useGroupPerks,
} from '../hooks/useGroupPerks'

import type {
  User,
} from '../types'

type Props = {
  user: User
  size?: 'sm' | 'md' | 'lg'
  // Sin corona (lugares chicos como el calendario).
  plain?: boolean
}

/*
 * Corona (premio de torneo) arriba
 * del avatar, según el tamaño.
 */
const crownSizes = {
  sm: '-top-2.5 text-xs',
  md: '-top-3 text-sm',
  lg: '-top-4 text-xl',
}

const sizes = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-14 w-14 text-base',
}

/*
 * La foto se muestra recién cuando terminó
 * de cargar; mientras, un círculo gris (así
 * el iPhone no la dibuja a medias).
 */
function AvatarPhoto({
  src,
  name,
  size,
  onError,
}: {
  src: string
  name: string
  size: NonNullable<Props['size']>
  onError: () => void
}) {
  const [loaded, setLoaded] = useState(false)

  return (
    <span
      className={`${sizes[size]} relative inline-flex shrink-0 overflow-hidden rounded-full border-2 border-white bg-zinc-200 shadow-sm`}
    >
      <img
        src={src}
        alt={name}
        title={name}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={onError}
        className={`h-full w-full object-cover transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </span>
  )
}

function AvatarImage({
  user,
  size = 'md',
}: Props) {
  const [
    imageFailed,
    setImageFailed,
  ] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [user.avatar])

  if (
    user.avatar &&
    !imageFailed
  ) {
    return (
      <AvatarPhoto
        key={user.avatar}
        src={user.avatar}
        name={user.name}
        size={size}
        onError={() => setImageFailed(true)}
      />
    )
  }

  return (
    <div
      title={user.name}
      className={`${sizes[size]} ${user.avatarColor} flex items-center justify-center rounded-full border-2 border-white font-bold text-white shadow-sm`}
    >
      {user.fallback}
    </div>
  )
}

function UserAvatar(props: Props) {
  const { crowned } = useGroupPerks()

  if (props.plain || !crowned.has(props.user.id)) {
    return <AvatarImage {...props} />
  }

  const size = props.size ?? 'md'

  return (
    <span className="relative inline-flex shrink-0">
      <AvatarImage {...props} />

      <span
        aria-label="Corona de campeón"
        title="Ganó el último torneo"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 drop-shadow ${crownSizes[size]}`}
      >
        👑
      </span>
    </span>
  )
}

export default UserAvatar