import { Award, CircleAlert, CircleCheck, CircleDashed, GraduationCap, LoaderCircle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EstadoDocumento, EstadoEtapa, EstadoExpediente, EstadoRequisito } from "@/types/dominio";

type Estado = EstadoRequisito | EstadoDocumento | EstadoEtapa | EstadoExpediente;
type Tinte = "chilca" | "cochinilla" | "qolle" | "urdimbre" | "indigo";

const MAPA: Record<Estado, [string, LucideIcon, Tinte]> = {
  pendiente: ["Pendiente", CircleDashed, "urdimbre"],
  presentado: ["En revisión", LoaderCircle, "qolle"],
  observado: ["Observado", CircleAlert, "cochinilla"],
  aprobado: ["Aprobado", CircleCheck, "chilca"],
  registrado: ["Por revisar", LoaderCircle, "qolle"],
  en_revision: ["En revisión", LoaderCircle, "qolle"],
  validado: ["Validado", CircleCheck, "chilca"],
  en_curso: ["En curso", LoaderCircle, "qolle"],
  completada: ["Completada", CircleCheck, "chilca"],
  en_tramite: ["En trámite", LoaderCircle, "qolle"],
  culminado: ["Culminado", Award, "indigo"],
  titulado: ["Titulado", GraduationCap, "chilca"],
};

const PILDORA: Record<Tinte, string> = {
  chilca: "bg-chilca-soft text-chilca-ink",
  cochinilla: "bg-cochinilla-soft text-cochinilla",
  qolle: "bg-qolle-soft text-qolle-ink",
  urdimbre: "bg-muted text-muted-foreground",
  indigo: "bg-indigo/10 text-indigo",
};
const ICONO: Record<Tinte, string> = {
  chilca: "text-chilca",
  cochinilla: "text-cochinilla",
  qolle: "text-qolle-ink",
  urdimbre: "text-muted-foreground",
  indigo: "text-indigo",
};

/** Icono de estado teñido con el tinte que le corresponde. */
export function EstadoIcono({ estado, className }: { estado: Estado; className?: string }) {
  const [, Icono, tinte] = MAPA[estado];
  return <Icono aria-hidden className={cn("size-4 shrink-0", ICONO[tinte], className)} />;
}

/** Estado como píldora teñida: chilca = aprobado, q'olle = en curso, cochinilla = atender. */
export function EstadoBadge({ estado, label, className }: { estado: Estado; label?: string; className?: string }) {
  const [texto, Icono, tinte] = MAPA[estado];
  return (
    <span className={cn("inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-[4px] px-2 text-xs font-semibold whitespace-nowrap", PILDORA[tinte], className)}>
      <Icono aria-hidden className="size-3.5" />
      {label ?? texto}
    </span>
  );
}
