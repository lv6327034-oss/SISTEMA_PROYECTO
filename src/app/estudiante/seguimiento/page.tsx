import Link from "next/link";
import { FileText, Upload } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { getMiExpediente } from "@/lib/data/expediente";
import { fechaHora, diasEntre } from "@/lib/formato";
import { PageHeader } from "@/components/page-header";
import { EtapasVertical } from "@/components/etapas-stepper";
import { EstadoIcono } from "@/components/estado-badge";
import { Timeline } from "@/components/timeline";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SinExpediente } from "../_components/sin-expediente";
import { ResponderForm } from "./responder-form";

export const metadata = { title: "Seguimiento" };

/** Dimensión 3 · Seguimiento del trámite: estado, observaciones e historial. */
export default async function SeguimientoPage() {
  const perfil = await requireRol("estudiante");
  const exp = await getMiExpediente(perfil.id);
  if (!exp) return <SinExpediente />;

  const abiertas = exp.observaciones.filter((o) => !o.resuelta_at);
  const levantadas = exp.observaciones.filter((o) => o.resuelta_at);
  const docPorId = new Map(exp.documentos.map((d) => [d.id, d]));
  const ultimo = exp.eventos[0]?.created_at;
  const nota = abiertas.length ? `Para avanzar: levantar ${abiertas.length} observación${abiertas.length > 1 ? "es" : ""}.` : undefined;

  return (
    <>
      <PageHeader
        titulo="Seguimiento"
        descripcion={<>Expediente <span className="font-mono text-foreground">{exp.codigo}</span>{ultimo && <> · última actividad hace {diasEntre(ultimo)} días</>}</>}
      />

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[1_1_300px]">
          <CardHeader>
            <CardTitle>Etapas</CardTitle>
            <CardDescription>{exp.etapas.filter((e) => e.estado === "completada").length} de {exp.etapas.length} completadas</CardDescription>
          </CardHeader>
          <CardContent><EtapasVertical etapas={exp.etapas} nota={nota} /></CardContent>
        </Card>

        <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Observaciones</CardTitle>
              <CardDescription>Responde para que Secretaría pueda levantarlas</CardDescription>
              {abiertas.length > 0 && <CardAction><Badge variant="destructive">{abiertas.length} abierta{abiertas.length > 1 ? "s" : ""}</Badge></CardAction>}
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {abiertas.length === 0 && <p className="text-sm text-muted-foreground">No tienes observaciones pendientes.</p>}
              {abiertas.map((o) => {
                const doc = o.documento_id ? docPorId.get(o.documento_id) : undefined;
                return (
                  <div key={o.id} className="overflow-hidden rounded-lg border">
                    <div className="flex gap-3 p-4">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">SA</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap justify-between gap-2 text-sm">
                          <span className="font-medium">Secretaría Académica</span>
                          <span className="text-xs text-muted-foreground">{fechaHora(o.creada_at)}</span>
                        </div>
                        <p className="mt-1 text-sm">{o.texto}</p>
                        {doc && <Badge variant="outline" className="mt-2"><FileText />{doc.nombre} · v{doc.version}</Badge>}
                      </div>
                    </div>
                    <div className="border-t bg-muted/30 p-4">
                      {o.respuesta ? (
                        <p className="text-sm">
                          <span className="font-medium">Tu respuesta:</span> {o.respuesta}
                          <span className="ml-1 text-xs text-muted-foreground">· {fechaHora(o.respondida_at)} · en revisión</span>
                        </p>
                      ) : (
                        <ResponderForm
                          observacionId={o.id}
                          adjuntar={<Link href="/estudiante/documentos" className={buttonVariants({ variant: "outline", size: "sm" })}><Upload />Adjuntar corrección</Link>}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
              {levantadas.length > 0 && (
                <details className="text-sm">
                  <summary className="cursor-pointer text-muted-foreground">{levantadas.length} observación{levantadas.length > 1 ? "es" : ""} levantada{levantadas.length > 1 ? "s" : ""}</summary>
                  <ul className="mt-3 divide-y border-t">
                    {levantadas.map((o) => (
                      <li key={o.id} className="flex items-center gap-3 py-2.5">
                        <EstadoIcono estado="aprobado" />
                        <span className="flex-1">{o.texto}</span>
                        <span className="text-xs text-muted-foreground">{fechaHora(o.resuelta_at)}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Historial</CardTitle>
              <CardDescription>Cada acción sobre tu expediente queda registrada</CardDescription>
            </CardHeader>
            <CardContent><Timeline eventos={exp.eventos} /></CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
