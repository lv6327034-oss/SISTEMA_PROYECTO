import { Bell, CircleCheck, MessageSquare, StepForward, CheckCheck, type LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { fechaHora } from "@/lib/formato";
import { marcarTodasLeidas } from "@/app/_actions/notificaciones";
import { PageHeader } from "@/components/page-header";
import { LinkTabs } from "@/components/link-tabs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Notificacion } from "@/types/dominio";

const icono = (t: string): LucideIcon =>
  /observ/i.test(t) ? MessageSquare : /validado|levantada|emitido/i.test(t) ? CircleCheck : /avanz/i.test(t) ? StepForward : Bell;

const grupo = (iso: string) => {
  const d = new Date(iso);
  const dias = (Date.now() - d.getTime()) / 86_400_000;
  if (dias < 7) return "Esta semana";
  return new Intl.DateTimeFormat("es-PE", { month: "long", year: "numeric", timeZone: "America/Lima" }).format(d);
};

export async function ListaNotificaciones({ usuarioId, filtro }: { usuarioId: string; filtro?: string }) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notificaciones")
    .select("*")
    .eq("usuario_id", usuarioId)
    .order("created_at", { ascending: false })
    .limit(100);
  const todas = (data ?? []) as Notificacion[];
  const noLeidas = todas.filter((n) => !n.leida).length;
  const items = filtro === "no-leidas" ? todas.filter((n) => !n.leida) : todas;

  const grupos = new Map<string, Notificacion[]>();
  for (const n of items) {
    const g = grupo(n.created_at);
    grupos.set(g, [...(grupos.get(g) ?? []), n]);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader titulo="Notificaciones" descripcion={`${noLeidas} sin leer · te avisamos al instante de cada cambio`}>
        {noLeidas > 0 && (
          <form action={marcarTodasLeidas}>
            <Button type="submit" variant="outline"><CheckCheck />Marcar todo como leído</Button>
          </form>
        )}
      </PageHeader>

      <LinkTabs
        label="Filtrar notificaciones"
        tabs={[
          { href: "?", label: "Todas", activo: filtro !== "no-leidas" },
          { href: "?f=no-leidas", label: "No leídas", activo: filtro === "no-leidas", contador: noLeidas },
        ]}
      />

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay notificaciones.</p>
      ) : (
        [...grupos.entries()].map(([g, lista]) => (
          <section key={g} className="flex flex-col gap-2">
            <h2 className="text-xs font-medium text-muted-foreground first-letter:uppercase">{g}</h2>
            <ul className="divide-y overflow-hidden rounded-lg border bg-card">
              {lista.map((n) => {
                const Icono = icono(n.titulo);
                return (
                  <li key={n.id} className={cn("flex items-start gap-3 px-4 py-3.5", !n.leida && "bg-muted/40")}>
                    <span aria-label={n.leida ? undefined : "Sin leer"} className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.leida ? "bg-transparent" : "bg-primary")} />
                    <Icono aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex justify-between gap-3">
                        <span className="text-sm font-medium">{n.titulo}</span>
                        <span className="text-xs whitespace-nowrap text-muted-foreground">{fechaHora(n.created_at)}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{n.mensaje}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
