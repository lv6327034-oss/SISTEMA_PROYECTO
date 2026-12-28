import { cn } from "@/lib/utils";
import type { EstadoEtapa } from "@/types/dominio";

type EtapaBanda = { nombre: string; estado: EstadoEtapa };

/**
 * Banda de pallay: el avance del expediente tejido en seis segmentos.
 * Completada = segmento tejido; en curso = tejido a medias; pendiente = solo urdimbre.
 * Una observación abierta anuda la etapa en curso con un punto de cochinilla.
 */
export function Pallay({
  etapas,
  observada = false,
  tamano = "lg",
  sobre = "indigo",
  leyenda = tamano === "lg",
  className,
}: {
  etapas: EtapaBanda[];
  observada?: boolean;
  tamano?: "lg" | "sm";
  sobre?: "indigo" | "claro";
  leyenda?: boolean;
  className?: string;
}) {
  const completas = etapas.filter((e) => e.estado === "completada").length;
  const actual = etapas.find((e) => e.estado === "en_curso");
  const etiqueta = actual
    ? `Etapa ${completas + 1} de ${etapas.length}: ${actual.nombre}${observada ? ", con observación abierta" : ""}`
    : `${completas} de ${etapas.length} etapas completadas`;

  return (
    <div
      className={cn("w-full", className)}
      style={{ ["--warp" as string]: sobre === "indigo" ? "rgb(230 232 242 / 0.4)" : "rgb(28 26 25 / 0.28)", ["--orilla" as string]: tamano === "lg" ? "3px" : "1px" }}
    >
      <div role="img" aria-label={etiqueta} className={cn("grid grid-cols-6", tamano === "lg" ? "h-9 gap-1" : "h-2.5 w-24 gap-0.5")}>
        {etapas.map((e, i) => (
          <span key={e.nombre} data-estado={e.estado} className="pallay-seg">
            {e.estado !== "pendiente" && <span className={cn("pallay-tejido", `pallay-m${i % 3}`)} />}
            {e.estado === "en_curso" && observada && (
              <span className={cn("absolute top-1/2 left-1/2 -translate-y-1/2 rounded-full bg-cochinilla ring-2", tamano === "lg" ? "size-2.5" : "size-1.5", sobre === "indigo" ? "ring-indigo" : "ring-card")} />
            )}
          </span>
        ))}
      </div>
      {leyenda && (
        <div className={cn("mt-1.5 grid grid-cols-6 gap-1 text-[11px] leading-tight", sobre === "indigo" ? "text-sidebar-foreground/75" : "text-muted-foreground")} aria-hidden>
          {etapas.map((e) => (
            <span key={e.nombre} className={cn("truncate", actual && e.estado !== "en_curso" && "max-sm:invisible", e.estado === "en_curso" && "max-sm:overflow-visible max-sm:whitespace-nowrap", e.estado === "en_curso" && (sobre === "indigo" ? "font-semibold text-white" : "font-semibold text-foreground"))}>
              {abreviar(e.nombre)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

const CORTOS: Record<string, string> = {
  "Solicitud de titulación": "Solicitud",
  "Verificación de requisitos": "Requisitos",
  "Revisión documental": "Documentos",
  "Evaluación / sustentación": "Evaluación",
  "Aprobación institucional": "Aprobación",
  "Emisión del título": "Título",
};
export const abreviar = (n: string) => CORTOS[n] ?? n;
