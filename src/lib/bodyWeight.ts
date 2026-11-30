import {
  supabase,
} from './supabase'

/*
 * ========================================
 * PESO (PRIVADO)
 * ========================================
 *
 * Tabla body_weights (migración
 * 20261130120000_peso_privado). La base
 * solo deja leer y escribir tus propios
 * registros: nadie del grupo los ve.
 *
 * Si la migración no se corrió, load
 * devuelve null y la pantalla lo avisa.
 */

export type WeightEntry = {
  id: string
  date: string
  weightKg: number
}

type Row = {
  id: string
  date: string
  weight_kg: number | string
}

function isMissing(
  error: {
    code?: string
  } | null,
) {
  return (
    error?.code === '42P01' ||
    error?.code === 'PGRST205'
  )
}

function toEntry(row: Row): WeightEntry {
  return {
    id: row.id,
    date: row.date,
    weightKg: Number(row.weight_kg),
  }
}

/*
 * Último año, del más viejo al más nuevo.
 * null = la tabla todavía no existe.
 */
export async function loadWeights(
  userId: string,
): Promise<WeightEntry[] | null> {
  const { data, error } = await supabase
    .from('body_weights')
    .select('id, date, weight_kg')
    .eq('user_id', userId)
    .order('date', { ascending: true })
    .limit(400)

  if (error) {
    if (!isMissing(error)) {
      console.error('loadWeights', error)
    }

    return isMissing(error) ? null : []
  }

  return (data as Row[]).map(toEntry)
}

/*
 * Guarda el peso del día (si ya había uno
 * ese día, lo reemplaza).
 */
export async function saveWeight(
  userId: string,
  date: string,
  weightKg: number,
): Promise<WeightEntry | null> {
  const { data, error } = await supabase
    .from('body_weights')
    .upsert(
      {
        user_id: userId,
        date,
        weight_kg: weightKg,
      },
      { onConflict: 'user_id,date' },
    )
    .select('id, date, weight_kg')
    .single()

  if (error) {
    console.error('saveWeight', error)
    return null
  }

  return toEntry(data as Row)
}

export async function deleteWeight(
  id: string,
): Promise<boolean> {
  const { error } = await supabase
    .from('body_weights')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('deleteWeight', error)
    return false
  }

  return true
}
