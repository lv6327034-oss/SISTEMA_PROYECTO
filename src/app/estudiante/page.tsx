import Link from "next/link";
import { ArrowRight, CircleAlert, GraduationCap, History, Upload } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { getMiExpediente, resumen, ultimaVersionPorRequisito } from "@/lib/data/expediente";
import { fecha, diasEntre } from "@/lib/formato";
import { PageHeader } from "@/components/page-header";
import { EstadoBadge } from "@/components/estado-badge";
import { Pallay } from "@/components/pallay";
import { CifrasFranja } from "@/components/stat-card";
import { Timeline } from "@/components/timeline";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { SinExpediente } from "./_components/sin-expediente";
import type { EstadoRequisito } from "@/types/dominio";

export const metadata = { title: "Mi trámite" };

const ORDEN: Record<EstadoRequisito, number> = { observado: 0, pendiente: 1, presentado: 2, aprobado: 3 };

export default async function EstudianteInicio() {
  const perfil = await requireRol("estudiante");
  const exp = await getMiExpediente(perfil.id);

  if (!exp) {
    return (
      <>
        <PageHeader titulo="Mi trámite" descripcion="Inicia tu proceso de titulación en línea." />
        <SinExpediente />
      </>
    );
  }

  const r = resumen(exp);
  const ultimas = ultimaVersionPorRequisito(exp.documentos);
  const lista = [...ultimas.values()];
  const validados = lista.filter((d) => d.estado === "validado").length;
  const obsAbierta = exp.observaciones.find((o) => !o.resuelta_at);
  const completas = exp.etapas.filter((e) => e.estado === "completada").length;
  const cerrado = exp.estado === "culminado" || exp.estado === "titulado";
  const requisitos = [...exp.requisitos].sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.requisito.orden - b.requisito.orden);
  const corregir = exp.requisitos.find((q) => q.estado === "observado");
  const cifras = (
    <CifrasFranja
      className="lg:grid-flow-row lg:grid-cols-2"
      cifras={[
        { label: "Requisitos aprobados", valor: `${r.requisitosAprobados}/${exp.requisitos.length}`, detalle: `${exp.requisitos.filter((q) => q.estado === "observado").length} observados` },
        { label: "Documentos validados", valor: `${validados}/${lista.length}`, detalle: `${exp.documentos.length} archivos subidos` },
      ]}
    />
  );

  return (
    <>
      <section className="-mx-4 -mt-4 bg-indigo px-4 pt-5 pb-6 text-sidebar-foreground md:mx-0 md:mt-0 md:rounded-lg md:px-8 md:pt-7 md:pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold text-white font-display md:text-4xl">
              {exp.titulo ? "Título emitido" : r.etapaActual?.etapa.nombre ?? "Trámite concluido"}
            </h1>
            <p className="mt-2 text-sm">
              <span className="font-mono font-semibold text-white">{exp.codigo}</span>
              {" · "}
              {exp.titulo
                ? `Registro N.° ${exp.titulo.numero_registro} · ${fecha(exp.titulo.fecha_emision)}`
                : r.etapaActual
                  ? `Etapa ${completas + 1} de ${exp.etapas.length} · ${exp.modalidad} · ${diasEntre(exp.fecha_inicio, exp.fecha_culminacion)} días`
                  : `${exp.modalidad} · esperando la emisión del título`}
            </p>
            {r.etapaActual?.etapa.descripcion && !exp.titulo && <p className="mt-0.5 text-sm text-sidebar-foreground/80">{r.etapaActual.etapa.descripcion}</p>}
          </div>
          <div className="hidden gap-2 md:flex">
            <Link href="/estudiante/seguimiento" className={buttonVariants({ variant: "ghost-inverse" })}><History />Historial</Link>
            {!cerrado && (
              <Link href="/estudiante/documentos" className={buttonVariants({ variant: obsAbierta ? "ghost-inverse" : "inverse" })}><Upload />Subir documento</Link>
            )}
          </div>
        </div>
        <Pallay className="mt-6" etapas={exp.etapas.map((e) => ({ nombre: e.etapa.nombre, estado: e.estado }))} observada={!!obsAbierta} />
      </section>

      {exp.titulo && (
        <div className="flex items-start gap-3 rounded-lg bg-chilca-soft px-4 py-3 text-chilca-ink">
          <GraduationCap className="mt-0.5 size-5 shrink-0" />
          <p className="text-sm"><span className="font-semibold">Felicitaciones, ya estás titulado.</span> Recoge tu título en Secretaría Académica con tu DNI.</p>
        </div>
      )}

      {obsAbierta && (
        <div className="flex flex-col gap-3 rounded-lg bg-cochinilla-soft p-4 sm:flex-row sm:items-center">
          <CircleAlert className="hidden size-5 shrink-0 text-cochinilla sm:block" />
          <div className="min-w-0 flex-1 text-cochinilla">
            <p className="font-semibold">
              {r.observacionesAbiertas === 1 ? "Tienes una observación por atender" : `Tienes ${r.observacionesAbiertas} observaciones por atender`}
            </p>
            <p className="text-sm text-cochinilla/90">{obsAbierta.texto}</p>
          </div>
          <Link
            href={corregir ? `/estudiante/documentos#req-${corregir.requisito_id}` : "/estudiante/seguimiento"}
            className={buttonVariants({ variant: "atender", className: "w-full sm:w-auto" })}
          >
            <Upload />Subir corrección
          </Link>
        </div>
      )}

      <div className="lg:hidden">{cifras}</div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="gap-2 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base">Requisitos</CardTitle>
            <CardAction className="text-sm text-muted-foreground">Lo pendiente primero</CardAction>
          </CardHeader>
          <CardContent className="px-0">
            <ul>
              {requisitos.map((q) => {
                const d = ultimas.get(q.requisito_id);
                const accion = !cerrado && (q.estado === "pendiente" || q.estado === "observado");
                return (
                  <li key={q.id} className="border-t first:border-t-0">
                    <Link
                      href={accion ? `/estudiante/documentos#req-${q.requisito_id}` : "/estudiante/requisitos"}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{q.requisito.nombre}</p>
                        <p className="truncate text-[13px] text-muted-foreground">
                          {d ? `${d.nombre} · v${d.version}` : q.requisito.descripcion ?? "Sin documento"}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <EstadoBadge estado={q.estado} />
                        <span className={cn("text-xs tabular-nums text-muted-foreground", !d && "invisible")}>{fecha(d?.revisado_at ?? d?.subido_at)}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <div className="hidden lg:block">{cifras}</div>
          <Card className="gap-3 py-4">
            <CardHeader className="px-4">
              <CardTitle className="text-base">Actividad reciente</CardTitle>
              <CardAction>
                <Link href="/estudiante/seguimiento" className={buttonVariants({ variant: "ghost", size: "sm" })}>Ver todo<ArrowRight /></Link>
              </CardAction>
            </CardHeader>
            <CardContent className="px-4"><Timeline eventos={exp.eventos.slice(0, 5)} /></CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
