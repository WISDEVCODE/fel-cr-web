import { cn } from '@/lib/utils'

/**
 * La ilustración del login (B2): un documento tributario electrónico ya certificado (sello con check y su código de
 * consulta) que viaja de este equipo al servidor por un enlace con candado, la huella fijada. Decorativa y sin datos
 * inventados (ni números, ni nombres, ni montos); usa el mismo vocabulario de trazos que `PortalIllustration`.
 */
export function IlustracionDocumental({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 320 220" fill="none" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className={cn('portal-illustration', className)}>
      <ellipse className="figure-guide" cx="160" cy="190" rx="138" ry="20" strokeDasharray="2 7" />
      {/* El equipo de la persona */}
      <g className="figure-layer figure-layer-back">
        <rect className="figure-panel" x="18" y="92" width="70" height="50" rx="7" />
        <path className="figure-line" d="M30 106h32M30 118h46" />
        <path className="figure-panel" d="M40 142h26l5 12H35Z" />
      </g>
      {/* El servidor (worker) */}
      <g className="figure-layer figure-layer-back">
        <rect className="figure-panel" x="236" y="74" width="66" height="34" rx="7" />
        <rect className="figure-panel" x="236" y="114" width="66" height="34" rx="7" />
        <circle className="figure-dot" cx="251" cy="91" r="2.4" />
        <circle className="figure-dot" cx="251" cy="131" r="2.4" />
        <path className="figure-line" d="M263 91h26M263 131h26" />
      </g>
      {/* El enlace cifrado con la huella fijada */}
      <path className="figure-guide" d="M88 117h28m88 0h32" />
      <path className="figure-accent figure-draw" pathLength="1" d="M88 117h28m88 0h32" />
      <g className="figure-seal">
        <rect className="figure-panel" x="209" y="95" width="22" height="18" rx="4" />
        <path className="figure-accent" d="M214 95v-5a6 6 0 0 1 12 0v5m-6 6v5" />
      </g>
      {/* El documento certificado */}
      <g className="figure-layer">
        <path className="figure-panel" d="M126 34h56l22 22v118a9 9 0 0 1-9 9h-69a9 9 0 0 1-9-9V43a9 9 0 0 1 9-9Z" />
        <path className="figure-line" d="M182 34v22h22M134 66h34M134 80h56M134 94h44" />
        <rect className="figure-soft" x="134" y="110" width="30" height="30" rx="4" />
        <path className="figure-line" d="M140 116h6v6h-6zm12 0h6v6h-6zm-12 12h6v6h-6zm12 4h6" />
        <path className="figure-line" d="M172 114h22M172 124h16M134 156h60" />
      </g>
      <g className="figure-seal">
        <circle className="figure-panel" cx="200" cy="152" r="20" />
        <circle className="figure-soft figure-accent" cx="200" cy="152" r="14" />
        <path className="figure-accent figure-draw" pathLength="1" d="m193 152 5 5 9-10" strokeWidth="2" />
      </g>
      <path className="figure-accent" opacity=".45" d="M110 52h8m-4-4v8m108-14h8m-4-4v8" />
    </svg>
  )
}
