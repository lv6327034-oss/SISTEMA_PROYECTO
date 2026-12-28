import { Award, CircleCheck, CircleDot, FileText, FolderPlus, ListChecks, MessageSquare, StepForward, type LucideIcon } from "lucide-react";
import { fechaHora } from "@/lib/formato";
import type { Evento } from "@/types/dominio";

const ICONO: Record<string, LucideIcon> = {
  creado: FolderPlus,
  documento: FileText,
  requisito: ListChecks,
  observacion: MessageSquare,
  etapa: StepForward,
  titulo: Award,
  validado: CircleCheck,
};

/** Historial del expediente en lista simple con separadores. */
export function Timeline({ eventos, vacio = "Sin actividad registrada." }: { eventos: Evento[]; vacio?: string }) {
  if (!eventos.length) return <p className="text-sm text-muted-foreground">{vacio}</p>;
  return (
    <ul className="divide-y">
      {eventos.map((e) => {
        const Icono = ICONO[e.tipo] ?? CircleDot;
        return (
          <li key={e.id} className="flex flex-wrap items-start gap-x-3 gap-y-0.5 py-2.5 first:pt-0 last:pb-0">
            <Icono aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <p className="min-w-0 flex-1 basis-48 text-sm">{e.descripcion}</p>
            <time className="pl-7 text-xs whitespace-nowrap text-muted-foreground sm:pl-0" dateTime={e.created_at}>{fechaHora(e.created_at)}</time>
          </li>
        );
      })}
    </ul>
  );
}
