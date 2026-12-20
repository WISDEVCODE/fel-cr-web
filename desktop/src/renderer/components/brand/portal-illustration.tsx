import { cn } from '@/lib/utils'

/** Escenas dibujadas en código (documentos, conexión, seguridad, búsqueda). Son decorativas:
 * sin cifras inventadas ni estados operativos, y fuera del árbol accesible. */
export function PortalIllustration({ variante = 'documentos', className }: {
  variante?: 'documentos' | 'conexion' | 'seguridad' | 'busqueda'
  className?: string
}) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 320 220" fill="none" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className={cn('portal-illustration', className)}>
      <ellipse className="figure-guide" cx="160" cy="187" rx="133" ry="22" strokeDasharray="2 7" />
      <path className="figure-guide" d="M20 110h280M160 20v186" strokeDasharray="2 7" />
      {variante === 'documentos' && <>
        <g className="figure-layer figure-layer-back">
          <rect className="figure-panel" x="70" y="43" width="136" height="146" rx="10" transform="rotate(-9 138 116)" />
          <path className="figure-guide" d="m82 82 82-13m-78 37 75-12" />
        </g>
        <g className="figure-layer">
          <path className="figure-panel" d="M107 30h82l30 30v118a10 10 0 0 1-10 10H107a10 10 0 0 1-10-10V40a10 10 0 0 1 10-10Z" />
          <path className="figure-line" d="M189 30v30h30M117 81h55M117 98h80M117 115h58" />
          <rect className="figure-soft" x="117" y="137" width="80" height="26" rx="5" />
          <path className="figure-accent" d="m126 150 4 4 7-8m9 4h40" />
        </g>
        <g className="figure-seal">
          <circle className="figure-panel" cx="228" cy="135" r="36" />
          <circle className="figure-soft figure-accent" cx="228" cy="135" r="27" />
          <path className="figure-accent figure-draw" pathLength="1" d="m216 135 8 8 16-17" strokeWidth="2" />
        </g>
        <path className="figure-accent" opacity=".45" d="M42 137h10m-5-5v10m220-64h10m-5-5v10" />
      </>}
      {variante === 'conexion' && <>
        <path className="figure-guide" d="M78 103h49m65 0h50M160 140v35" />
        <path className="figure-accent figure-draw" pathLength="1" d="M78 103h49m65 0h50M160 140v35" />
        <g className="figure-layer figure-layer-back">
          <rect className="figure-panel" x="27" y="68" width="65" height="70" rx="9" />
          <path className="figure-line" d="M40 84h38M40 98h38M40 113h23" />
          <circle className="figure-dot" cx="77" cy="122" r="2" />
          <rect className="figure-panel" x="229" y="68" width="65" height="70" rx="9" />
          <path className="figure-line" d="M242 84h38M242 98h38M242 113h23" />
          <circle className="figure-dot" cx="280" cy="122" r="2" />
        </g>
        <g className="figure-layer">
          <rect className="figure-panel" x="115" y="55" width="90" height="94" rx="15" />
          <rect className="figure-soft" x="132" y="72" width="56" height="56" rx="10" />
          <path className="figure-accent" d="M142 91h36m-6-6 6 6-6 6m6 16h-36m6-6-6 6 6 6" />
        </g>
        <rect className="figure-panel" x="136" y="174" width="48" height="20" rx="6" />
        <path className="figure-accent" d="M147 184h26" />
      </>}
      {variante === 'seguridad' && <>
        <g className="figure-layer figure-layer-back">
          <rect className="figure-panel" x="56" y="53" width="140" height="123" rx="10" />
          <path className="figure-line" d="M73 74h77M73 92h106M73 110h67" />
          <rect className="figure-soft" x="73" y="134" width="79" height="21" rx="5" />
          <path className="figure-accent" d="M84 144h51" />
        </g>
        <g className="figure-layer">
          <path className="figure-panel" d="m220 58 48 19v46c0 32-48 57-48 57s-48-25-48-57V77Z" />
          <path className="figure-accent" d="m220 68 39 15v40c0 22-39 45-39 45s-39-23-39-45V83Z" />
          <path className="figure-line" d="M210 110v-10a10 10 0 0 1 20 0v10" />
          <rect className="figure-soft figure-accent" x="204" y="110" width="32" height="26" rx="6" />
          <path className="figure-accent" d="M220 120v7" />
        </g>
      </>}
      {variante === 'busqueda' && <>
        <g className="figure-layer figure-layer-back">
          <rect className="figure-panel" x="79" y="45" width="133" height="133" rx="10" transform="rotate(-7 145 111)" />
        </g>
        <g className="figure-layer">
          <rect className="figure-panel" x="93" y="38" width="133" height="145" rx="10" />
          <path className="figure-line" d="M111 62h65M111 80h96M111 98h55" />
          <rect className="figure-soft" x="111" y="117" width="61" height="9" rx="4" />
        </g>
        <g className="figure-seal">
          <circle className="figure-panel" cx="215" cy="136" r="32" />
          <circle className="figure-accent" cx="215" cy="136" r="23" />
          <path className="figure-accent" d="m238 159 22 22M207 136h16" strokeWidth="2" />
        </g>
      </>}
    </svg>
  )
}
