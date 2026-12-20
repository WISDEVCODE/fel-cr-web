import { cn } from "@/lib/utils";

/** La línea de identidad de Signa, bajo el nombre en el login y en el arranque (Signa no es solo de un país). */
export const LINEA_MARCA = "FACTURACIÓN ELECTRÓNICA · GUATEMALA";

// El isotipo de Signa (kit de marca aprobado, identidad 01 original: la cinta horizontal fluida; docs/marca/LEEME.txt).
// El trazo es el `path` de docs/marca/06-integracion/Signa-geometria.json, lienzo de 64 × 64, relleno en --brand-blue
// (fijo: el logo se ve igual en los dos temas), sin trazo, contorno, resplandor ni relieve. Una prueba compara el `d`
// con ese archivo del kit.
//
// No hay wordmark aquí. El nombre «Signa» se escribe en Space Grotesk donde haga falta; el login lo pone como su <h1>,
// con la línea de `MarcaSigna` debajo.
const TRAZO =
  "M4 39.570353 C19.219147 39.570353 20.209672 37.24876 26.309398 26.280725 C35.605944 9.564425 50.934769 12.602435 60 12.602435 L60 24.729398 C49.741724 24.729398 43.150135 24.832535 36.662147 37.297829 C28.078976 53.788576 15.101268 51.506189 4 51.506189 Z";

export function LogoGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("size-6", className)}>
      <path d={TRAZO} fill="var(--brand-blue)" />
    </svg>
  );
}

// La baldosa del kit: campo azul marino PLANO. La de la barra lateral mide 40 px, con radio de 8,75 px y el símbolo de 30 px de
// ancho visible (75 % de la baldosa; el lienzo del isotipo es de 64 unidades con 56 visibles, de ahí 34,29 px). Las otras dos
// tallas guardan las mismas proporciones (radio 21,875 %; símbolo visible 75 %).
export function LogoMark({ className, size = "md" }: { className?: string; size?: "md" | "lg" | "sm" }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden bg-brand-navy",
        size === "lg" && "size-16 rounded-[14px]",
        size === "md" && "size-12 rounded-[10.5px]",
        size === "sm" && "size-10 rounded-[8.75px]",
        className,
      )}
    >
      <LogoGlyph className={size === "lg" ? "size-[54.86px]" : size === "md" ? "size-[41.14px]" : "size-[34.29px]"} />
    </span>
  );
}

/** Isotipo, nombre y línea de identidad apilados (login y arranque). El nombre es el `<h1>` de la pantalla. */
export function MarcaFel({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-3 text-center", className)}>
      <LogoMark size="lg" />
      <div className="space-y-1.5">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.035em]">FELCR</h1>
        <p className="font-heading text-[0.625rem] font-semibold tracking-[0.22em] text-brand uppercase">{LINEA_MARCA}</p>
      </div>
    </div>
  );
}
