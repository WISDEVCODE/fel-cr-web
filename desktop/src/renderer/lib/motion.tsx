import { motion } from 'motion/react'
import { Children, createElement, isValidElement, useSyncExternalStore, type ReactNode } from 'react'

// Movimiento con propósito (referencia visual §1.6 y §10): entradas de 250–420 ms con
// cubic-bezier(0.16, 1, 0.3, 1), sin bucles (salvo las auroras del login) y respetando
// `prefers-reduced-motion`: con la preferencia, nada se desplaza ni se anima.

export const transicion = { duration: 0.32, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }

const CONSULTA = '(prefers-reduced-motion: reduce)'
const hayMatchMedia = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'

function suscribir(aviso: () => void) {
  if (!hayMatchMedia()) return () => {}
  const mql = window.matchMedia(CONSULTA)
  mql.addEventListener('change', aviso)
  return () => mql.removeEventListener('change', aviso)
}

/** `true` si la persona pidió menos movimiento al sistema operativo. Se actualiza si lo cambia. */
export function useMovimientoReducido(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => (hayMatchMedia() ? window.matchMedia(CONSULTA).matches : false),
    () => false,
  )
}

/** La transición que toca: la de la referencia o ninguna (`duration: 0`) con movimiento reducido. */
export function useTransicion() {
  return useMovimientoReducido() ? { duration: 0 } : transicion
}

/** Entrada de un bloque: sube 8 px y aparece; con movimiento reducido, un `div` quieto. */
export function Aparecer({ children, retraso = 0, className }: { children: ReactNode; retraso?: number; className?: string }) {
  const reducido = useMovimientoReducido()
  if (reducido) return createElement('div', { className }, children)
  return createElement(
    motion.div,
    { className, initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { ...transicion, delay: retraso } },
    children,
  )
}

/**
 * La entrada de una página al navegar (plan, B3): opacidad y 6 px, 320 ms con la curva de la referencia. Se monta de nuevo en
 * cada ruta (`key` del llamador). Con movimiento reducido, un `div` sin estilo: aparece en su sitio.
 */
export function TransicionPagina({ children, className }: { children: ReactNode; className?: string }) {
  const reducido = useMovimientoReducido()
  if (reducido) {
    return (
      <div data-slot="pagina" className={className}>
        {children}
      </div>
    )
  }
  return (
    <motion.div data-slot="pagina" className={className} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={transicion}>
      {children}
    </motion.div>
  )
}

/** Cuántos bloques entran escalonados como máximo (plan, B3); los demás aparecen sin animación. */
export const MAX_ESCALONADOS = 8
/** El paso entre bloques (referencia visual §10: 35 a 100 ms entre bloques). */
const PASO_S = 0.035

/**
 * Entrada escalonada de los hijos: los primeros `MAX_ESCALONADOS` suben 6 px y aparecen uno tras otro; del noveno en adelante,
 * sin animación (una lista larga no espera a que termine). Con movimiento reducido, todos quietos.
 */
export function Escalonado({ children, className }: { children: ReactNode; className?: string }) {
  const reducido = useMovimientoReducido()
  return (
    <div className={className}>
      {Children.toArray(children).map((hijo, i) => {
        const clave = isValidElement(hijo) && hijo.key !== null ? hijo.key : i
        if (i >= MAX_ESCALONADOS) {
          return (
            <div key={clave} className="min-w-0">
              {hijo}
            </div>
          )
        }
        if (reducido) {
          return (
            <div key={clave} data-slot="escalonado" className="min-w-0">
              {hijo}
            </div>
          )
        }
        return (
          <motion.div
            key={clave}
            data-slot="escalonado"
            className="min-w-0"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transicion, delay: i * PASO_S }}
          >
            {hijo}
          </motion.div>
        )
      })}
    </div>
  )
}
