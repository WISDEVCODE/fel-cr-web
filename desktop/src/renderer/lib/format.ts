import { InstanteSchema, partesFechaCivil, partesFechaHoraServidor } from '@/domain/fechas'

// Formatos de la interfaz: es-SV y la hora de El Salvador (UTC-6 todo el año). Un formateador por tipo de
// fecha (C20): la fecha civil y la fecha-hora del servidor se parten como texto y NUNCA pasan por `Date`;
// solo los instantes se convierten, con `Intl` en America/El_Salvador. Ninguno lanza: una entrada fuera
// de su formato sale tal cual.

export const ZONA = 'America/El_Salvador'
const LOCALE = 'es-SV'

const partesInstante = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function enElSalvador(d: Date) {
  const p = Object.fromEntries(partesInstante.formatToParts(d).map((x) => [x.type, x.value]))
  return { anio: p.year!, mes: p.month!, dia: p.day!, hora: p.hour!, minuto: p.minute! }
}

/** `2026-11-07` → `07/11/2026`. */
export function formatoFechaCivil(texto: string): string {
  const p = partesFechaCivil(texto)
  return p ? `${p.dia}/${p.mes}/${p.anio}` : texto
}

/** `2026-11-07T23:30:00` → `07/11/2026 23:30`: la hora de pared del servidor, literal. */
export function formatoFechaHoraServidor(texto: string): string {
  const p = partesFechaHoraServidor(texto)
  return p ? `${p.dia}/${p.mes}/${p.anio} ${p.hora}:${p.minuto}` : texto
}

/** `2026-11-08T05:30:00.000Z` o `2026-11-07T23:30:00.000-06:00` → `07/11/2026 23:30` (hora de El Salvador). */
export function formatoInstante(texto: string): string {
  if (!InstanteSchema.safeParse(texto).success) return texto
  const d = new Date(texto)
  if (Number.isNaN(d.getTime())) return texto
  const p = enElSalvador(d)
  return `${p.dia}/${p.mes}/${p.anio} ${p.hora}:${p.minuto}`
}

/**
 * La fecha de una línea de log: un instante se formatea; cualquier otra cosa (los logs heredados del WPF
 * traen `DateTime.Now.ToString()`) sale cruda con la etiqueta «fecha sin formato», sin ocultar la línea (C34).
 */
export function formatoFechaLog(texto: string): { texto: string; etiqueta?: 'fecha sin formato' } {
  // Un instante válido nunca se escribe igual que su forma `dd/MM/yyyy HH:mm`: si no cambió, no lo era.
  const formateado = formatoInstante(texto)
  return formateado !== texto ? { texto: formateado } : { texto, etiqueta: 'fecha sin formato' }
}

/** La fecha civil de El Salvador en que cae un instante (`yyyy-MM-dd`): «hoy» en filtros y selectores. */
export function fechaCivilDe(instante: Date): string {
  const p = enElSalvador(instante)
  return `${p.anio}-${p.mes}-${p.dia}`
}

const enteros = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })

/** `1234567` → `1,234,567`. */
export function formatoEntero(n: number): string {
  return enteros.format(n)
}

/** Número con separadores de es-SV; con `decimales`, exactamente esos. */
export function formatoNumero(n: number, decimales?: number): string {
  return new Intl.NumberFormat(
    LOCALE,
    decimales === undefined ? { maximumFractionDigits: 20 } : { minimumFractionDigits: decimales, maximumFractionDigits: decimales },
  ).format(n)
}

/**
 * Hace cuánto fue un instante (ISO 8601 con zona), contra `ahoraMs` (el reloj de quien pinta: el instante del servidor y el reloj del equipo,
 * sin pasar por fecha civil): «hace un momento» (menos de un minuto o en el futuro), «hace 5 min», «hace 3 h», «hace 2 d». Un texto que no es un
 * instante sale tal cual.
 */
export function formatoHace(instante: string, ahoraMs: number): string {
  if (!InstanteSchema.safeParse(instante).success) return instante
  const ms = Date.parse(instante)
  if (Number.isNaN(ms)) return instante
  const s = Math.floor((ahoraMs - ms) / 1000)
  if (s < 60) return 'hace un momento'
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`
  if (s < 86_400) return `hace ${Math.floor(s / 3600)} h`
  return `hace ${Math.floor(s / 86_400)} d`
}

/** Una duración en segundos: «45 s», «12 min», «3 h 12 min», «2 d 4 h» (sin la unidad menor si es cero). */
export function formatoDuracion(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos))
  if (s < 60) return `${s} s`
  if (s < 3600) return `${Math.floor(s / 60)} min`
  if (s < 86_400) {
    const m = Math.floor((s % 3600) / 60)
    return m === 0 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 3600)} h ${m} min`
  }
  const h = Math.floor((s % 86_400) / 3600)
  return h === 0 ? `${Math.floor(s / 86_400)} d` : `${Math.floor(s / 86_400)} d ${h} h`
}
