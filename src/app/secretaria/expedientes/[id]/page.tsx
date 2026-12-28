import Link from "next/link";
import { notFound } from "next/navigation";
import { ClipboardCheck, FileText, Lock } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { getExpedienteCompleto, resumen, ultimaVersionPorRequisito, urlsFirmadas } from "@/lib/data/expediente";
import { diasEntre, fecha, fechaHora, num } from "@/lib/formato";
import { EstadoBadge } from "@/components/estado-badge";
import { Pallay } from "@/components/pallay";
import { LinkTabs } from "@/components/link-tabs";
import { Timeline } from "@/components/timeline";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AvanzarEtapaBoton, FilaRevision, LevantarObservacion } from "./controles";

export default async function ExpedienteDetalle({ params, searchParams }: PageProps<"/secretaria/expedientes/[id]">) {
  const perfil = await requireRol("secretaria", "director");
  const { id } = await params;
  const { tab } = await searchParams;
  const pestana = tab === "observaciones" || tab === "historial" ? tab : "documentos";
  const exp = await getExpedienteCompleto(id);
  if (!exp) notFound();

  const r = resumen(exp);
  const ultimas = ultimaVersionPorRequisito(exp.documentos);
  const urls = await urlsFirmadas([...ultimas.values()].map((d) => d.storage_path));
  const abiertas = exp.observaciones.filter((o) => !o.resuelta_at);
  const codigoEtapa = r.etapaActual?.etapa.codigo;
  const enEmision = codigoEtapa === "emision";

  // Motivos que bloquean "Completar etapa" (mismas reglas que la función avanzar_etapa)
  const docsSinValidar = [...ultimas.values()].filter((d) => d.estado !== "validado").length;
  const reqSinAprobar = exp.requisitos.filter((q) => q.requisito.obligatorio && q.estado !== "aprobado").length;
  const motivos = [
    codigoEtapa === "requisitos" && reqSinAprobar > 0 && `aprobar ${reqSinAprobar} requisito(s) obligatorio(s)`,
    codigoEtapa === "documental" && docsSinValidar > 0 && `revisar ${docsSinValidar} documento(s)`,
    abiertas.length > 0 && `levantar ${abiertas.length} observación(es)`,
  ].filter(Boolean) as string[];

  const revisiones = exp.documentos.filter((d) => d.revisado_at);
  const promRevision = revisiones.length
    ? revisiones.reduce((s, d) => s + (new Date(d.revisado_at!).getTime() - new Date(d.subido_at).getTime()), 0) / revisiones.length / 86_400_000
    : null;

  return (
    <>
      <section className="-mx-4 -mt-4 bg-indigo px-4 pt-5 pb-6 text-sidebar-foreground md:mx-0 md:mt-0 md:rounded-lg md:px-8 md:pt-7 md:pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="flex flex-wrap items-center gap-3 text-3xl font-bold text-white font-display">
              {exp.estudiante?.nombres} {exp.estudiante?.apellidos}
              <EstadoBadge estado={exp.estado} />
            </h1>
            <p className="mt-2 text-sm">
              <span className="font-mono font-semibold text-white">{exp.codigo}</span>
              {" · "}DNI {exp.estudiante?.dni ?? "—"} · {exp.modalidad} · {diasEntre(exp.fecha_inicio, exp.fecha_culminacion)} días
            </p>
            <p className="mt-0.5 text-sm text-sidebar-foreground/80">
              {r.etapaActual
                ? `Etapa ${r.etapaActual.etapa.orden} de ${exp.etapas.length}: ${r.etapaActual.etapa.nombre} · desde el ${fecha(r.etapaActual.iniciada_at)}`
                : `Título N.° ${exp.titulo?.numero_registro ?? "—"} · ${fecha(exp.titulo?.fecha_emision)}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/investigacion/ficha/${exp.id}`} className={buttonVariants({ variant: "ghost-inverse" })}><ClipboardCheck />Ficha</Link>
            {r.etapaActual && !enEmision && <AvanzarEtapaBoton expedienteId={exp.id} bloqueado={motivos.length > 0} />}
            {enEmision && perfil.rol === "director" && <Link href="/director/titulos" className={buttonVariants({ variant: "inverse" })}>Emitir título</Link>}
          </div>
        </div>
        <Pallay className="mt-6" etapas={exp.etapas.map((e) => ({ nombre: e.etapa.nombre, estado: e.estado }))} observada={abiertas.length > 0} />
      </section>

      {r.etapaActual && !enEmision && motivos.length > 0 && (
        <div className="flex items-start gap-3 rounded-lg border bg-card px-4 py-3 text-sm">
          <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p><span className="font-semibold">Aún no puedes completar esta etapa.</span> <span className="text-muted-foreground">Falta {motivos.join(" y ")}.</span></p>
        </div>
      )}
      {enEmision && perfil.rol !== "director" && (
        <div className="flex items-start gap-3 rounded-lg border bg-card px-4 py-3 text-sm">
          <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p><span className="font-semibold">Pendiente de emisión.</span> <span className="text-muted-foreground">Dirección registra el título desde el módulo Títulos.</span></p>
        </div>
      )}

      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
          <LinkTabs
            label="Secciones del expediente"
            tabs={[
              { href: "?tab=documentos", label: "Documentos", activo: pestana === "documentos", contador: exp.requisitos.length },
              { href: "?tab=observaciones", label: "Observaciones", activo: pestana === "observaciones", contador: abiertas.length },
              { href: "?tab=historial", label: "Historial", activo: pestana === "historial" },
            ]}
          />

          {pestana === "documentos" && (
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead className="pl-4">Requisito</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="pr-4 text-right">Revisión</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exp.requisitos.map((q) => {
                    const d = ultimas.get(q.requisito_id);
                    const porRevisar = d && (d.estado === "registrado" || d.estado === "en_revision");
                    const sinDoc = !d && q.estado !== "aprobado";
                    const info = (
                      <>
                        <div className="font-medium">{q.requisito.nombre}</div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
                          {d ? (
                            <>
                              <FileText className="size-3.5" />
                              {urls.get(d.storage_path) ? (
                                <a href={urls.get(d.storage_path)} target="_blank" rel="noreferrer" className="text-indigo underline decoration-indigo/25 underline-offset-4 hover:decoration-indigo">{d.nombre}</a>
                              ) : (
                                <span title="Archivo de demostración sin contenido">{d.nombre}</span>
                              )}
                              <span className="tabular-nums">· v{d.version} · {fechaHora(d.subido_at)}</span>
                            </>
                          ) : (
                            "Sin documento"
                          )}
                        </div>
                      </>
                    );
                    const estadoBadge = <EstadoBadge estado={d ? d.estado : q.estado} />;
                    if (porRevisar || sinDoc) {
                      return (
                        <FilaRevision
                          key={q.id}
                          expedienteId={exp.id}
                          documentoId={porRevisar ? d!.id : undefined}
                          expedienteRequisitoId={porRevisar ? undefined : q.id}
                          info={info}
                          estado={estadoBadge}
                        />
                      );
                    }
                    return (
                      <TableRow key={q.id}>
                        <TableCell className="py-3 pl-4 whitespace-normal">{info}</TableCell>
                        <TableCell>{estadoBadge}</TableCell>
                        <TableCell className="pr-4 text-right text-xs text-muted-foreground tabular-nums">{d?.revisado_at ? fecha(d.revisado_at) : "—"}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {pestana === "observaciones" && (
            <Card>
              <CardContent className="flex flex-col gap-4">
                {exp.observaciones.length === 0 && <p className="text-sm text-muted-foreground">Este expediente no tiene observaciones.</p>}
                {exp.observaciones.map((o) => (
                  <div key={o.id} className="flex flex-col gap-2 border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm">{o.texto}</p>
                      {o.resuelta_at ? <EstadoBadge estado="aprobado" label="Levantada" /> : <EstadoBadge estado="observado" label="Abierta" />}
                    </div>
                    <span className="text-xs text-muted-foreground">Creada {fechaHora(o.creada_at)}{o.resuelta_at && ` · levantada ${fechaHora(o.resuelta_at)}`}</span>
                    {o.respuesta && <p className="border-l-2 pl-3 text-sm text-muted-foreground"><span className="font-medium text-foreground">Respuesta:</span> {o.respuesta}</p>}
                    {!o.resuelta_at && <div><LevantarObservacion expedienteId={exp.id} observacionId={o.id} /></div>}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {pestana === "historial" && (
            <Card><CardContent><Timeline eventos={exp.eventos} /></CardContent></Card>
          )}
        </div>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <Card className="gap-4">
            <CardHeader><CardTitle>Resumen</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
                <dt className="text-muted-foreground">Avance</dt><dd className="text-right font-medium tabular-nums">{r.porcentajeEtapas}%</dd>
                <dt className="text-muted-foreground">Requisitos aprobados</dt><dd className="text-right font-medium tabular-nums">{r.requisitosAprobados} de {exp.requisitos.length}</dd>
                <dt className="text-muted-foreground">Documentos registrados</dt><dd className="text-right font-medium tabular-nums">{exp.documentos.length}</dd>
                <dt className="text-muted-foreground">Revisión promedio</dt><dd className="text-right font-medium tabular-nums">{promRevision === null ? "—" : `${num(promRevision, 1)} días`}</dd>
                <dt className="text-muted-foreground">Inicio</dt><dd className="text-right font-medium whitespace-nowrap">{fecha(exp.fecha_inicio)}</dd>
                <dt className="text-muted-foreground">Escuela</dt><dd className="text-right font-medium" title={exp.escuela?.nombre}>{exp.escuela?.siglas ?? exp.escuela?.nombre}</dd>
              </dl>
            </CardContent>
          </Card>

          {abiertas.length > 0 && pestana !== "observaciones" && (
            <Card className="gap-4">
              <CardHeader>
                <CardTitle>Observación abierta</CardTitle>
                <CardDescription>{fechaHora(abiertas[0].creada_at)}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-sm">{abiertas[0].texto}</p>
                {abiertas[0].respuesta && <p className="border-l-2 pl-3 text-sm text-muted-foreground">{abiertas[0].respuesta}</p>}
                <LevantarObservacion expedienteId={exp.id} observacionId={abiertas[0].id} />
                {abiertas.length > 1 && <Link href="?tab=observaciones" className="text-sm underline underline-offset-4">Ver las {abiertas.length}</Link>}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
