import { z } from 'zod'

// Los tres tipos de fecha del contrato (C20, L137, L148). Cada uno con su esquema; los dos primeros se
// trabajan SOLO como texto (este archivo tiene `Date` prohibido por lint y una prueba lo espía).
//
// | Tipo                         | En el cable                          | Ejemplos de campos                         |
// | Fecha civil                  | `yyyy-MM-dd`                         | license.dueDate, from/to, byDay[].date     |
// | Fecha y hora SQL sin zona    | `yyyy-MM-ddTHH:mm:ss` (pared del servidor) | sendDate, columnas datetime          |
// | Instante                     | ISO 8601 con `Z` u offset            | expiresAt, lastCycleAt, notAfter, log.Date |

const esBisiesto = (a: number) => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0
const DIAS_POR_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** Partes numéricas de `yyyy-MM-dd` si es una fecha del calendario que existe; si no, `null`. */
export function partesFechaCivil(texto: string): { anio: string; mes: string; dia: string } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto)
  if (!m) return null
  const [, anio, mes, dia] = m as unknown as [string, string, string, string]
  const a = Number(anio)
  const me = Number(mes)
  const d = Number(dia)
  if (me < 1 || me > 12 || d < 1) return null
  const maximo = me === 2 && esBisiesto(a) ? 29 : DIAS_POR_MES[me - 1]!
  return d <= maximo ? { anio, mes, dia } : null
}

/** Partes de `yyyy-MM-ddTHH:mm:ss` (sin fracción ni zona) si la fecha existe y la hora es válida. */
export function partesFechaHoraServidor(texto: string): { anio: string; mes: string; dia: string; hora: string; minuto: string } | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(texto)
  if (!m) return null
  const [, fecha, hora, minuto, segundo] = m as unknown as [string, string, string, string, string]
  const f = partesFechaCivil(fecha)
  if (!f || Number(hora) > 23 || Number(minuto) > 59 || Number(segundo) > 59) return null
  return { ...f, hora, minuto }
}

export const FechaCivilSchema = z.string().refine((t) => partesFechaCivil(t) !== null, 'Fecha civil inválida (yyyy-MM-dd)')

export const FechaHoraServidorSchema = z
  .string()
  .refine((t) => partesFechaHoraServidor(t) !== null, 'Fecha y hora del servidor inválida (yyyy-MM-ddTHH:mm:ss)')

/** Instante: ISO 8601 con `Z` (DTO tipados) o con offset `±hh:mm` (líneas de log, C34). Sin zona, no. */
export const InstanteSchema = z.iso.datetime({ offset: true })

export type FechaCivil = z.infer<typeof FechaCivilSchema>
export type FechaHoraServidor = z.infer<typeof FechaHoraServidorSchema>
export type Instante = z.infer<typeof InstanteSchema>

/**
 * El número de día de una fecha civil existente (días desde 1970-01-01 en el calendario gregoriano proléptico), o `null`.
 * Aritmética de enteros sobre el texto (algoritmo `days_from_civil` de H. Hinnant): sin `Date`, sin zona.
 */
export function numeroDeDia(texto: string): number | null {
  const p = partesFechaCivil(texto)
  if (!p) return null
  const m = Number(p.mes)
  const d = Number(p.dia)
  const y = Number(p.anio) - (m <= 2 ? 1 : 0)
  const era = Math.floor(y / 400)
  const yoe = y - era * 400
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy
  return era * 146097 + doe - 719468
}

/** La fecha civil `yyyy-MM-dd` del número de día `n` (inverso de `numeroDeDia`, `civil_from_days`). */
export function fechaDeNumero(n: number): string {
  const z = n + 719468
  const era = Math.floor(z / 146097)
  const doe = z - era * 146097
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365)
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100))
  const mp = Math.floor((5 * doy + 2) / 153)
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1
  const m = mp + (mp < 10 ? 3 : -9)
  const y = yoe + era * 400 + (m <= 2 ? 1 : 0)
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

/** `fecha` desplazada `dias` días (fecha civil existente), o `null` si `fecha` no lo es. */
export function sumarDiasCivil(fecha: string, dias: number): string | null {
  const n = numeroDeDia(fecha)
  return n === null ? null : fechaDeNumero(n + dias)
}
