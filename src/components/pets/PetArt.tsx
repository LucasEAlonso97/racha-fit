/*
 * ========================================
 * MASCOTAS DEL GRUPO: ILUSTRACIONES
 * ========================================
 *
 * Cuatro animales argentinos, dibujados de
 * frente en SVG (diseño propio de Racha):
 *
 *  - Saturnino, el elefante marino
 *  - Carpi, el carpincho
 *  - Yagua, el yaguareté
 *  - Pingo, el pingüino de Magallanes
 *
 * Cada uno tiene 3 etapas (cría, joven,
 * adulto) y 4 ánimos (dormido, triste,
 * contento, eufórico). La cara es común a
 * todos; el cuerpo y los detalles cambian.
 */

export type PetSpecies =
  | 'saturnino'
  | 'carpi'
  | 'yagua'
  | 'pingo'

export type PetStage =
  | 'baby'
  | 'young'
  | 'adult'

export type PetMood =
  | 'sleepy'
  | 'sad'
  | 'happy'
  | 'ecstatic'

type ArtProps = {
  species: PetSpecies
  stage: PetStage
  mood: PetMood
  size?: number
  fit?: boolean
  title?: string
}

const INK = '#2b2230'

const STAGE_SCALE: Record<PetStage, number> = {
  baby: 0.66,
  young: 0.84,
  adult: 1,
}

/*
 * ========================================
 * CARA (COMÚN)
 * ========================================
 */

type FaceProps = {
  x: number
  y: number
  gap: number
  eye: number
  mood: PetMood
  mouthY: number
  mouth?: boolean
  blush?: string
  light?: boolean
}

function Face({
  x,
  y,
  gap,
  eye,
  mood,
  mouthY,
  mouth = true,
  blush = '#ff8fa3',
  light = false,
}: FaceProps) {
  const ink = light ? '#ffffff' : INK
  const left = x - gap / 2
  const right = x + gap / 2

  return (
    <g>
      {(mood === 'happy' || mood === 'ecstatic') && (
        <>
          <ellipse cx={left - eye * 0.9} cy={y + eye * 1.5} rx={eye * 0.9} ry={eye * 0.5} fill={blush} opacity="0.55" />
          <ellipse cx={right + eye * 0.9} cy={y + eye * 1.5} rx={eye * 0.9} ry={eye * 0.5} fill={blush} opacity="0.55" />
        </>
      )}

      {mood === 'happy' && (
        <>
          {[left, right].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy={y} r={eye} fill={ink} />
              <circle cx={cx + eye * 0.35} cy={y - eye * 0.38} r={eye * 0.36} fill={light ? INK : '#ffffff'} />
            </g>
          ))}
        </>
      )}

      {mood === 'ecstatic' && (
        <>
          {[left, right].map((cx) => (
            <path
              key={cx}
              d={`M${cx - eye} ${y + eye * 0.35} Q${cx} ${y - eye * 1.3} ${cx + eye} ${y + eye * 0.35}`}
              fill="none"
              stroke={ink}
              strokeWidth={eye * 0.55}
              strokeLinecap="round"
            />
          ))}
        </>
      )}

      {mood === 'sad' && (
        <>
          {[left, right].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={y + eye * 0.15} r={eye * 0.88} fill={ink} />
              <circle cx={cx + eye * 0.3} cy={y - eye * 0.2} r={eye * 0.3} fill={light ? INK : '#ffffff'} />
              <path
                d={
                  i === 0
                    ? `M${cx - eye} ${y - eye * 1.4} L${cx + eye * 0.6} ${y - eye * 1.9}`
                    : `M${cx + eye} ${y - eye * 1.4} L${cx - eye * 0.6} ${y - eye * 1.9}`
                }
                stroke={ink}
                strokeWidth={eye * 0.35}
                strokeLinecap="round"
              />
            </g>
          ))}
          <path
            d={`M${right + eye * 0.4} ${y + eye * 0.9} q${eye * 0.5} ${eye * 0.9} 0 ${eye * 1.4} q${-eye * 0.5} ${-eye * 0.5} 0 ${-eye * 1.4}z`}
            fill="#7cc4f5"
          />
        </>
      )}

      {mood === 'sleepy' && (
        <>
          {[left, right].map((cx) => (
            <path
              key={cx}
              d={`M${cx - eye} ${y} Q${cx} ${y + eye * 1.1} ${cx + eye} ${y}`}
              fill="none"
              stroke={ink}
              strokeWidth={eye * 0.42}
              strokeLinecap="round"
            />
          ))}
        </>
      )}

      {mouth && mood === 'happy' && (
        <path d={`M${x - eye * 0.9} ${mouthY} Q${x} ${mouthY + eye * 1.2} ${x + eye * 0.9} ${mouthY}`} fill="none" stroke={ink} strokeWidth={eye * 0.36} strokeLinecap="round" />
      )}

      {mouth && mood === 'ecstatic' && (
        <g>
          <path d={`M${x - eye * 1.1} ${mouthY - eye * 0.2} Q${x} ${mouthY + eye * 2} ${x + eye * 1.1} ${mouthY - eye * 0.2}Z`} fill={ink} />
          <ellipse cx={x} cy={mouthY + eye * 0.85} rx={eye * 0.55} ry={eye * 0.35} fill="#ff7a8a" />
        </g>
      )}

      {mouth && mood === 'sad' && (
        <path d={`M${x - eye * 0.8} ${mouthY + eye * 0.6} Q${x} ${mouthY - eye * 0.3} ${x + eye * 0.8} ${mouthY + eye * 0.6}`} fill="none" stroke={ink} strokeWidth={eye * 0.34} strokeLinecap="round" />
      )}

      {mouth && mood === 'sleepy' && (
        <ellipse cx={x} cy={mouthY + eye * 0.3} rx={eye * 0.35} ry={eye * 0.45} fill={ink} />
      )}
    </g>
  )
}

/*
 * ========================================
 * EXTRAS SEGÚN EL ÁNIMO
 * ========================================
 */

function MoodExtras({ mood, top }: { mood: PetMood; top: number }) {
  if (mood === 'sleepy') {
    return (
      <g fill="#8b7fd6" fontFamily="Inter, system-ui, sans-serif" fontWeight="900">
        <text x="168" y={top + 4} fontSize="22">z</text>
        <text x="184" y={top - 14} fontSize="28">z</text>
        <text x="202" y={top - 36} fontSize="34">Z</text>
      </g>
    )
  }

  if (mood === 'ecstatic') {
    const star = (cx: number, cy: number, r: number, color: string) => (
      <path
        key={`${cx}-${cy}`}
        d={`M${cx} ${cy - r} Q${cx + r * 0.18} ${cy - r * 0.18} ${cx + r} ${cy} Q${cx + r * 0.18} ${cy + r * 0.18} ${cx} ${cy + r} Q${cx - r * 0.18} ${cy + r * 0.18} ${cx - r} ${cy} Q${cx - r * 0.18} ${cy - r * 0.18} ${cx} ${cy - r}Z`}
        fill={color}
      />
    )

    return (
      <g>
        {star(40, top + 10, 12, '#ffc83d')}
        {star(204, top - 4, 14, '#ff9f43')}
        {star(196, top + 60, 8, '#ffc83d')}
        {star(30, top + 70, 7, '#ff9f43')}
      </g>
    )
  }

  return null
}

/*
 * ========================================
 * SATURNINO (ELEFANTE MARINO)
 * ========================================
 */

function Saturnino({ stage, mood }: { stage: PetStage; mood: PetMood }) {
  const baby = stage === 'baby'
  const adult = stage === 'adult'
  const body = baby ? '#b8b4c2' : '#9a8577'
  const shade = baby ? '#9f9aab' : '#7e6a5e'
  const belly = baby ? '#dcd9e3' : '#c8b3a3'

  return (
    <g>
      {/* Cuerpo: una gran gota recostada */}
      <path d="M120 40 C172 40 204 92 208 150 C211 192 186 208 120 208 C54 208 29 192 32 150 C36 92 68 40 120 40Z" fill={body} />
      <path d="M120 40 C172 40 204 92 208 150 C209 168 205 182 196 191 C200 130 170 66 120 62 C78 64 48 104 42 160 C36 150 32 158 32 150 C36 92 68 40 120 40Z" fill="#ffffff" opacity="0.12" />
      <ellipse cx="120" cy="170" rx="58" ry="34" fill={belly} />

      {/* Aletas */}
      <path d="M44 176 C26 184 18 200 30 206 C44 210 60 200 66 190Z" fill={shade} />
      <path d="M196 176 C214 184 222 200 210 206 C196 210 180 200 174 190Z" fill={shade} />

      {/* Bigotes */}
      <g stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.5">
        <path d="M86 128 L58 122" />
        <path d="M86 134 L56 136" />
        <path d="M154 128 L182 122" />
        <path d="M154 134 L184 136" />
      </g>

      <Face x={120} y={102} gap={baby ? 50 : 46} eye={baby ? 9 : 8} mood={mood} mouthY={adult ? 150 : 132} />

      {/* Hocico: de bulto (joven) a trompa (adulto) */}
      {!baby && !adult && <ellipse cx="120" cy="120" rx="16" ry="11" fill={shade} />}
      {!baby && !adult && <ellipse cx="114" cy="119" rx="3" ry="2.4" fill={INK} />}
      {!baby && !adult && <ellipse cx="126" cy="119" rx="3" ry="2.4" fill={INK} />}

      {adult && (
        <g>
          <path d="M104 108 C102 124 104 140 112 146 C118 150 124 150 128 146 C136 140 138 124 136 108 C130 104 110 104 104 108Z" fill={shade} />
          <path d="M106 112 C106 124 108 136 114 141" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="114" cy="143" rx="3.2" ry="2.4" fill={INK} />
          <ellipse cx="126" cy="143" rx="3.2" ry="2.4" fill={INK} />
        </g>
      )}

      {baby && <ellipse cx="120" cy="120" rx="7" ry="5" fill={INK} />}
    </g>
  )
}

/*
 * ========================================
 * CARPI (CARPINCHO)
 * ========================================
 */

function Carpi({ stage, mood }: { stage: PetStage; mood: PetMood }) {
  const baby = stage === 'baby'
  const adult = stage === 'adult'
  const fur = '#b07a4f'
  const dark = '#8a5a36'
  const snout = '#9b6942'

  return (
    <g>
      {/* Cuerpo (barrilito) */}
      <rect x="44" y="118" width="152" height="92" rx="46" fill={dark} />
      <rect x="50" y="118" width="140" height="84" rx="42" fill={fur} />

      {/* Patitas */}
      <rect x="66" y="188" width="30" height="22" rx="10" fill={dark} />
      <rect x="144" y="188" width="30" height="22" rx="10" fill={dark} />

      {/* Cabeza cuadradita */}
      <rect x="58" y={baby ? 46 : 40} width="124" height={baby ? 104 : 112} rx="44" fill={fur} />
      <path d={`M70 ${baby ? 70 : 64} Q120 ${baby ? 52 : 46} 170 ${baby ? 70 : 64}`} fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="8" strokeLinecap="round" />

      {/* Orejitas */}
      <ellipse cx="74" cy={baby ? 50 : 44} rx="13" ry="11" fill={dark} />
      <ellipse cx="166" cy={baby ? 50 : 44} rx="13" ry="11" fill={dark} />
      <ellipse cx="74" cy={baby ? 51 : 45} rx="6" ry="5" fill="#6d4429" />
      <ellipse cx="166" cy={baby ? 51 : 45} rx="6" ry="5" fill="#6d4429" />

      {/* Hocico ancho */}
      <rect x="82" y="108" width="76" height="44" rx="22" fill={snout} />
      <ellipse cx="106" cy="122" rx="6" ry="4.5" fill={INK} />
      <ellipse cx="134" cy="122" rx="6" ry="4.5" fill={INK} />

      <Face x={120} y={88} gap={64} eye={baby ? 8 : 7} mood={mood} mouthY={136} />

      {/* Adulto: una naranjita en la cabeza (clásico carpincho zen) */}
      {adult && (
        <g>
          <circle cx="120" cy="30" r="17" fill="#ff9f1c" />
          <circle cx="114" cy="24" r="5" fill="#ffffff" opacity="0.35" />
          <path d="M120 14 Q128 4 138 8 Q130 16 120 14Z" fill="#4caf50" />
        </g>
      )}
    </g>
  )
}

/*
 * ========================================
 * YAGUA (YAGUARETÉ)
 * ========================================
 */

function Rosette({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g fill="#5b3a1e">
      <circle cx={x - r * 0.7} cy={y} r={r * 0.42} />
      <circle cx={x + r * 0.7} cy={y - r * 0.2} r={r * 0.42} />
      <circle cx={x} cy={y - r * 0.8} r={r * 0.42} />
      <circle cx={x + r * 0.15} cy={y + r * 0.7} r={r * 0.42} />
    </g>
  )
}

function Yagua({ stage, mood }: { stage: PetStage; mood: PetMood }) {
  const baby = stage === 'baby'
  const adult = stage === 'adult'
  const coat = '#e8a33c'
  const light = '#fde7bf'

  return (
    <g>
      {/* Cola */}
      <path d="M176 196 C214 192 222 150 204 132" fill="none" stroke={coat} strokeWidth="16" strokeLinecap="round" />
      <path d="M206 140 L202 132" stroke="#5b3a1e" strokeWidth="16" strokeLinecap="round" />

      {/* Cuerpo sentado */}
      <path d="M62 210 C54 160 76 128 120 128 C164 128 186 160 178 210Z" fill={coat} />
      <path d="M96 210 C94 176 104 150 120 150 C136 150 146 176 144 210Z" fill={light} />
      {!baby && <Rosette x={80} y={176} r={9} />}
      {!baby && <Rosette x={160} y={170} r={9} />}
      {adult && <Rosette x={74} y={200} r={8} />}
      {adult && <Rosette x={166} y={198} r={8} />}

      {/* Patas delanteras */}
      <ellipse cx="100" cy="206" rx="15" ry="9" fill={light} />
      <ellipse cx="140" cy="206" rx="15" ry="9" fill={light} />

      {/* Orejas */}
      <circle cx="74" cy="56" r="20" fill={coat} />
      <circle cx="166" cy="56" r="20" fill={coat} />
      <circle cx="74" cy="56" r="10" fill="#5b3a1e" />
      <circle cx="166" cy="56" r="10" fill="#5b3a1e" />

      {/* Cabeza */}
      <ellipse cx="120" cy="96" rx="62" ry="56" fill={coat} />
      <ellipse cx="120" cy="120" rx="34" ry="26" fill={light} />
      {!baby && <Rosette x={78} y={92} r={7} />}
      {!baby && <Rosette x={162} y={92} r={7} />}
      <Rosette x={120} y={62} r={adult ? 8 : 6} />

      {/* Nariz */}
      <path d="M112 110 L128 110 L120 119Z" fill="#c2564b" />

      <Face x={120} y={92} gap={50} eye={baby ? 9 : 8} mood={mood} mouthY={124} />

      {/* Bigotes */}
      <g stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.45">
        <path d="M92 120 L66 116" />
        <path d="M92 126 L64 128" />
        <path d="M148 120 L174 116" />
        <path d="M148 126 L176 128" />
      </g>

      {/* Adulto: vincha deportiva */}
      {adult && (
        <g>
          <path d="M62 74 Q120 52 178 74 L176 86 Q120 66 64 86Z" fill="#7c3aed" />
          <path d="M120 64 L124 72 L132 72 L126 77 L128 85 L120 80 L112 85 L114 77 L108 72 L116 72Z" fill="#ffffff" />
        </g>
      )}
    </g>
  )
}

/*
 * ========================================
 * PINGO (PINGÜINO DE MAGALLANES)
 * ========================================
 */

function Pingo({ stage, mood }: { stage: PetStage; mood: PetMood }) {
  const baby = stage === 'baby'
  const young = stage === 'young'
  const back = baby ? '#a3a2b4' : young ? '#5d5a6e' : '#25232e'

  return (
    <g>
      {/* Patitas */}
      <ellipse cx="100" cy="206" rx="18" ry="7" fill="#f08a6a" />
      <ellipse cx="140" cy="206" rx="18" ry="7" fill="#f08a6a" />

      {/* Cuerpo */}
      <path d="M120 30 C170 30 194 90 192 140 C190 186 162 206 120 206 C78 206 50 186 48 140 C46 90 70 30 120 30Z" fill={back} />

      {/* Aletas */}
      <path d="M52 112 C30 128 26 158 36 170 C46 160 54 140 58 124Z" fill={back} />
      <path d="M188 112 C210 128 214 158 204 170 C194 160 186 140 182 124Z" fill={back} />

      {/* Panza blanca */}
      <path d="M120 96 C152 96 170 128 168 160 C166 188 148 200 120 200 C92 200 74 188 72 160 C70 128 88 96 120 96Z" fill={baby ? '#d9d8e3' : '#ffffff'} />

      {/* Banda del pecho (Magallanes) */}
      {!baby && (
        <path d="M76 138 Q120 158 164 138 L166 150 Q120 170 74 150Z" fill={back} />
      )}

      {/* Cara blanca y la franja que baja desde el ojo */}
      <ellipse cx="120" cy="80" rx="46" ry="34" fill={baby ? '#c9c8d6' : back} />
      {!baby && (
        <g fill="#ffffff">
          {/* Franja que nace sobre el ojo y rodea la cara hasta la garganta */}
          <path d="M98 50 Q70 54 70 82 Q71 106 96 118 Q120 126 144 118 Q169 106 170 82 Q170 54 142 50 Q166 62 162 84 Q159 104 138 110 Q120 115 102 110 Q81 104 78 84 Q74 62 98 50Z" />
        </g>
      )}

      {/* Pico con la manchita rosa */}
      <path d="M110 92 Q120 84 130 92 Q120 106 110 92Z" fill={INK} />
      {!baby && <path d="M110 92 Q114 86 120 86 L120 90 Q115 90 112 94Z" fill="#f2a3a3" />}

      <Face x={120} y={76} gap={44} eye={baby ? 8 : 7} mood={mood} mouthY={104} mouth={false} light={!baby} />

      {/* Cría: plumón despeinado */}
      {baby && (
        <path d="M108 32 Q112 18 118 30 Q122 16 128 30 Q134 20 134 34" fill="none" stroke="#a3a2b4" strokeWidth="5" strokeLinecap="round" />
      )}

      {/* Adulto: bufanda (siempre tiene frío) */}
      {stage === 'adult' && (
        <g>
          <path d="M74 112 Q120 132 166 112 L166 126 Q120 146 74 126Z" fill="#ef4444" />
          <path d="M146 124 L156 160 L142 162 L136 128Z" fill="#dc2626" />
          <g stroke="#ffffff" strokeWidth="3" opacity="0.7">
            <path d="M96 120 L94 132" />
            <path d="M120 124 L120 136" />
            <path d="M144 120 L146 132" />
          </g>
        </g>
      )}
    </g>
  )
}

/*
 * ========================================
 * COMPONENTE
 * ========================================
 */

const SPECIES_ART = {
  saturnino: Saturnino,
  carpi: Carpi,
  yagua: Yagua,
  pingo: Pingo,
}

function PetArt({
  species,
  stage,
  mood,
  size = 160,
  title,
  fit = false,
}: ArtProps) {
  const Art = SPECIES_ART[species]
  const scale = STAGE_SCALE[stage]

  /*
   * fit: recorta el aire alrededor para que
   * una cría no quede chiquita en su caja.
   */
  const side = 240 * scale
  const viewBox = fit
    ? `${120 - side / 2} ${224 - side} ${side} ${side}`
    : '0 0 240 240'

  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      role="img"
      aria-label={title}
      className="overflow-visible"
    >
      {title && <title>{title}</title>}

      {/* Sombra en el piso */}
      <ellipse cx="120" cy="214" rx={80 * scale} ry={9 * scale} fill={INK} opacity="0.1" />

      <g
        transform={`translate(120 212) scale(${scale}) translate(-120 -212)`}
        opacity={mood === 'sleepy' ? 0.92 : 1}
      >
        <Art stage={stage} mood={mood} />
      </g>

      <MoodExtras mood={mood} top={212 - 190 * scale} />
    </svg>
  )
}

export default PetArt
