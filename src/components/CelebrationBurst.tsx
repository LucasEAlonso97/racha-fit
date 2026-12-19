import {
  useEffect,
  useMemo,
  useSyncExternalStore,
  type CSSProperties,
} from 'react'

import {
  clearBurst,
  getBurst,
  subscribeBurst,
} from '../lib/celebrate'

const SPARKS = 10
const DURATION_MS = 950

/*
 * Festejo al guardar la actividad del día:
 * el emoji grande aparece en el centro con
 * un mensaje corto y unas chispas salen
 * hacia los costados. Corto y sin tapar
 * nada (no bloquea toques).
 * Montado una sola vez, en main.tsx.
 */
function CelebrationBurst() {
  const burst = useSyncExternalStore(
    subscribeBurst,
    getBurst,
  )

  useEffect(() => {
    if (!burst) {
      return
    }

    const timer = window.setTimeout(
      clearBurst,
      DURATION_MS,
    )

    return () => {
      window.clearTimeout(timer)
    }
  }, [burst])

  /* Chispas en círculo, siempre iguales. */
  const sparks = useMemo(
    () =>
      burst
        ? Array.from(
            { length: SPARKS },
            (_, index) => {
              const angle =
                (index / SPARKS) * Math.PI * 2
              const distance =
                90 + (index % 3) * 22

              return {
                x: Math.cos(angle) * distance,
                y: Math.sin(angle) * distance,
                size: 16 + (index % 3) * 5,
              }
            },
          )
        : [],
    [burst],
  )

  if (!burst) {
    return null
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[95] flex items-center justify-center motion-reduce:hidden"
    >
      <div className="relative flex flex-col items-center">
        {sparks.map((spark, index) => (
          <span
            key={`${burst.id}-${index}`}
            aria-hidden="true"
            className="celebration-spark absolute left-1/2 top-12"
            style={
              {
                fontSize: `${spark.size}px`,
                '--x': `${spark.x}px`,
                '--y': `${spark.y}px`,
              } as CSSProperties
            }
          >
            {burst.emoji}
          </span>
        ))}

        <span
          aria-hidden="true"
          className="celebration-pop flex h-24 w-24 items-center justify-center rounded-full bg-white text-6xl shadow-xl shadow-orange-200"
        >
          {burst.emoji}
        </span>

        <span className="celebration-label mt-3 rounded-full bg-violet-600 px-4 py-1.5 text-sm font-black text-white shadow-lg">
          {burst.message}
        </span>
      </div>
    </div>
  )
}

export default CelebrationBurst
