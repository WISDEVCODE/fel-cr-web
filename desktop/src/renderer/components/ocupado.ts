import { createContext, useContext } from 'react'

/**
 * «Hay una escritura en curso en este formulario» (lo fija `FormDialog ocupado`). Los controles de la app que no son nativos
 * (`Switch`, `Checkbox`, sobre Base UI) lo leen y se deshabilitan solos: un `<fieldset disabled>` solo alcanza a los controles
 * nativos. Así, mientras se envía, ningún campo del diálogo cambia y lo que viajó es lo que se ve (B6 C01).
 */
export const OcupadoContext = createContext(false)
export const useOcupado = () => useContext(OcupadoContext)
