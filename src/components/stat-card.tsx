import { cn } from "@/lib/utils";

export type Cifra = { label: string; valor: React.ReactNode; detalle?: React.ReactNode; tono?: "normal" | "alerta" };

/** Franja de cifras: un solo contenedor con celdas separadas por hilos, en lugar de tarjetas sueltas. */
export function CifrasFranja({ cifras, className }: { cifras: Cifra[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 overflow-hidden rounded-lg border bg-card lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none", className)}>
      {cifras.map((c) => (
        <div key={c.label} className="flex flex-col gap-1 border-b border-r p-4 last:border-r-0 lg:border-b-0 [&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r">
          <dt className="text-[13px] text-muted-foreground">{c.label}</dt>
          <dd className={cn("text-2xl font-semibold tabular-nums font-display", c.tono === "alerta" && "text-cochinilla")}>{c.valor}</dd>
          {c.detalle && <dd className="text-[13px] text-muted-foreground">{c.detalle}</dd>}
        </div>
      ))}
    </dl>
  );
}
