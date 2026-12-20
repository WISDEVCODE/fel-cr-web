import { z } from 'zod'

// Estados de documento que muestra la aplicacion (los de FELCR: PENDIENTE, EN-PROCESO, ACEPTADO, RECHAZADO, DESCARTADO, ANULADA).
export const EstadoDocumentoSchema = z.enum(['PENDIENTE', 'EN-PROCESO', 'ACEPTADO', 'RECHAZADO', 'DESCARTADO', 'ANULADA'])
export type EstadoDocumento = z.infer<typeof EstadoDocumentoSchema>

export const ESTADO_DOCUMENTO_ETIQUETA: Record<EstadoDocumento, string> = {
  PENDIENTE: 'Pendiente',
  'EN-PROCESO': 'En proceso',
  ACEPTADO: 'Aceptado',
  RECHAZADO: 'Rechazado',
  DESCARTADO: 'Descartado',
  ANULADA: 'Anulada',
}
