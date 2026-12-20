import { cn } from '@/lib/utils'

// El fondo del login (de fel-wdc-v3): el único momento de marca de la app. Cuatro capas, en el orden en que se apila
// la luz: 1) aurora grande arriba, --brand al 26 %; 2) aurora baja a la izquierda, --brand al 14 %, en reversa;
// 3) rejilla de 72 px con máscara radial; 4) viñeta que baja las esquinas. Todo inerte (aria-hidden, sin eventos,
// z-0); el contenido va en relative z-10. Las auroras son el único bucle permitido (referencia visual) y solo con
// `motion-safe:`: con movimiento reducido quedan quietas.
export function AuthBackdrop({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none fixed inset-0 z-0 overflow-hidden', className)}>
      <div className="absolute inset-0 bg-background" />
      <div
        className={cn(
          'absolute -top-[45%] left-1/2 h-[110vh] w-[130vw] -translate-x-1/2 rounded-[50%]',
          'bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand),transparent_74%),transparent)]',
          'blur-3xl motion-safe:animate-[aurora-drift_22s_ease-in-out_infinite]',
        )}
      />
      <div
        className={cn(
          'absolute -bottom-[35%] -left-[15%] h-[80vh] w-[80vw] rounded-[50%]',
          'bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand),transparent_86%),transparent)]',
          'blur-3xl motion-safe:animate-[aurora-drift_28s_ease-in-out_infinite_reverse]',
        )}
      />
      <div
        className={cn(
          'absolute inset-0 opacity-70',
          'bg-[linear-gradient(to_right,color-mix(in_oklch,var(--foreground),transparent_92%)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground),transparent_92%)_1px,transparent_1px)]',
          'bg-[size:72px_72px]',
          '[mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,black,transparent_75%)]',
        )}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_100%_80%_at_50%_50%,transparent_35%,color-mix(in_oklch,var(--background),transparent_25%))]" />
    </div>
  )
}
