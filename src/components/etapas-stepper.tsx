import { EstadoIcono } from "@/components/estado-badge";
import { cn } from "@/lib/utils";
import { fecha } from "@/lib/formato";
import type { ExpedienteEtapa } from "@/types/dominio";

const detalle = (e: ExpedienteEtapa) =>
  e.estado === "completada" ? `Completada ${fecha(e.completada_at)}`
  : e.estado === "en_curso" ? `En curso desde ${fecha(e.iniciada_at)}`
  : "Pendiente";

/** Etapas en horizontal con icono de estado (tarjeta "Etapas del proceso"). */
export function EtapasStepper({ etapas }: { etapas: ExpedienteEtapa[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {etapas.map((e) => (
        <li key={e.id} className="flex items-start gap-2.5" aria-current={e.estado === "en_curso" ? "step" : undefined}>
          <EstadoIcono estado={e.estado} className="mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className={cn("text-sm leading-tight", e.estado === "pendiente" ? "text-muted-foreground" : "font-medium")}>{e.etapa.nombre}</span>
            <span className="text-xs text-muted-foreground">{detalle(e)}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Etapas en vertical con línea de conexión (seguimiento). */
export function EtapasVertical({ etapas, nota }: { etapas: ExpedienteEtapa[]; nota?: string }) {
  return (
    <ol className="flex flex-col">
      {etapas.map((e, i) => (
        <li key={e.id} className="relative flex gap-3 pb-6 last:pb-0">
          {i < etapas.length - 1 && <span aria-hidden className="absolute top-6 bottom-1 left-[7.5px] w-px bg-border" />}
          <EstadoIcono estado={e.estado} className="relative mt-0.5 bg-background" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className={cn("text-sm", e.estado === "pendiente" ? "text-muted-foreground" : "font-medium")}>{e.etapa.nombre}</span>
            <span className="text-[13px] text-muted-foreground">{detalle(e)}</span>
            {e.estado === "en_curso" && nota && (
              <span className="mt-1.5 rounded-md border bg-muted/40 px-2.5 py-2 text-[13px]">{nota}</span>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
