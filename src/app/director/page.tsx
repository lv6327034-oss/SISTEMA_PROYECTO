import Link from "next/link";
import { Download, TriangleAlert } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { diasEntre, num } from "@/lib/formato";
import { METAS } from "@/lib/indicadores/metas";
import { PageHeader } from "@/components/page-header";
import { Pallay } from "@/components/pallay";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { EstadoExpediente, Indicadores } from "@/types/dominio";

export const metadata = { title: "Panel" };

type FilaInd = Indicadores & { expediente_id: string; codigo: string; escuela_id: string; estado: EstadoExpediente };
type Exp = {
  id: string;
  codigo: string;
  escuela_id: string;
  estado: EstadoExpediente;
  updated_at: string;
  estudiante: { nombres: string; apellidos: string } | null;
  escuela: { siglas: string | null } | null;
  etapas: { estado: string; etapa: { nombre: string; orden: number } }[];
};

const prom = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null).map(Number);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

export default async function DirectorPanel({ searchParams }: PageProps<"/director">) {
  await requireRol("director");
  const { escuela: esc } = await searchParams;
  const supabase = await createClient();
  const [{ data: ind }, { data: exps }, { data: escuelas }, { data: etapasCat }] = await Promise.all([
    supabase.from("v_indicadores_expediente").select("*"),
    supabase
      .from("expedientes")
      .select("id, codigo, escuela_id, estado, updated_at, estudiante:profiles!expedientes_estudiante_id_fkey(nombres, apellidos), escuela:escuelas(siglas), etapas:expediente_etapas(estado, etapa:etapas(nombre, orden))"),
    supabase.from("escuelas").select("id, nombre, siglas").order("nombre"),
    supabase.from("etapas").select("nombre, orden").order("orden"),
  ]);
  const escuelaId = typeof esc === "string" && (escuelas ?? []).some((e) => e.id === esc) ? esc : "";
  const filas = ((ind ?? []) as FilaInd[]).filter((f) => !escuelaId || f.escuela_id === escuelaId);
  const expedientes = ((exps ?? []) as unknown as Exp[]).filter((e) => !escuelaId || e.escuela_id === escuelaId);

  const total = filas.length;
  const por = (e: EstadoExpediente) => filas.filter((f) => f.estado === e).length;
  const titulados = filas.filter((f) => f.i14 === 1);
  const tTitulo = prom(titulados.map((f) => f.i16));
  const tRevision = prom(filas.map((f) => f.i8));
  const tRespuesta = prom(filas.map((f) => f.i11));
  const reqProm = prom(filas.map((f) => f.i4));
  const bajo70 = filas.filter((f) => f.i4 !== null && Number(f.i4) < 70).length;

  const enCurso = new Map<string, number>();
  for (const e of expedientes) {
    const actual = e.etapas.find((x) => x.estado === "en_curso");
    if (actual) enCurso.set(actual.etapa.nombre, (enCurso.get(actual.etapa.nombre) ?? 0) + 1);
  }
  const barras = (etapasCat ?? []).map((e) => ({ nombre: e.nombre, n: enCurso.get(e.nombre) ?? 0 }));
  const max = Math.max(1, ...barras.map((b) => b.n));
  const totalCurso = barras.reduce((s, b) => s + b.n, 0);
  const top = [...barras].sort((a, b) => b.n - a.n).filter((b) => b.n === max && b.n > 0);
  
  const atencion = expedientes
    .filter((e) => e.estado !== "titulado" && diasEntre(e.updated_at) > METAS.diasSinActividad)
    .sort((a, b) => a.updated_at.localeCompare(b.updated_at))
    .slice(0, 6);

  const estados = [
    { label: "En trámite", n: por("en_tramite"), color: "bg-qolle" },
    { label: "Observados", n: por("observado"), color: "bg-cochinilla" },
    { label: "Culminados sin título", n: por("culminado"), color: "bg-indigo" },
    { label: "Titulados", n: por("titulado"), color: "bg-chilca" },
  ];
  const tiempos = [
    { label: "Revisión documental", item: 8, valor: tRevision, meta: METAS.revisionDocumental },
    { label: "Respuesta a observaciones", item: 11, valor: tRespuesta, meta: METAS.respuestaObservaciones },
    { label: "Proceso completo", item: 16, valor: tTitulo, meta: METAS.procesoCompleto },
  ];

  return (
    <>
      <PageHeader titulo="Panel" descripcion="Indicadores del proceso de titulación calculados con los datos del sistema">
        <Link href="/investigacion/exportar" className={buttonVariants({ variant: "outline" })}><Download />Exportar</Link>
      </PageHeader>

      <section className="grid gap-4 rounded-lg border bg-card p-5 md:grid-cols-[auto_minmax(0,1fr)] md:items-end md:gap-10 md:p-6">
        <div>
          <p className="text-sm text-muted-foreground">Tiempo promedio hasta el título</p>
          <p className={cn("mt-1 text-5xl font-bold tabular-nums font-display", tTitulo !== null && tTitulo > METAS.procesoCompleto && "text-cochinilla")}>
            {tTitulo === null ? "—" : `${num(tTitulo)} días`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Meta: {METAS.procesoCompleto} días · {tTitulo === null ? "sin titulados aún" : tTitulo <= METAS.procesoCompleto ? "dentro de la meta" : `${num(tTitulo - METAS.procesoCompleto)} días por encima`}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
          {[
            ["Expedientes", `${total}`, `${total - por("titulado")} en curso`],
            ["Titulados", `${por("titulado")}`, `${total ? Math.round((100 * por("titulado")) / total) : 0}% del total`],
            ["Listos para título", `${por("culminado")}`, "pendientes de emisión"],
            ["Requisitos cumplidos", reqProm === null ? "—" : `${num(reqProm)}%`, `${bajo70} bajo 70%`],
          ].map(([l, v, d]) => (
            <div key={l} className="border-l pl-3">
              <dt className="text-muted-foreground">{l}</dt>
              <dd className="text-lg font-semibold tabular-nums">{v}</dd>
              <dd className="text-xs text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Expedientes por etapa</CardTitle>
          <CardDescription>Cada segmento crece con los expedientes en curso en esa etapa; el nudo marca el cuello de botella</CardDescription>
          <CardAction>
            <div role="group" aria-label="Escuela" className="inline-flex overflow-hidden rounded-md border shadow-xs">
              {[{ id: "", siglas: "Todas" }, ...(escuelas ?? [])].map((e) => (
                <Link
                  key={e.id || "todas"}
                  href={e.id ? `?escuela=${e.id}` : "?"}
                  aria-current={escuelaId === e.id ? "true" : undefined}
                  className={cn("border-l px-3 py-1.5 text-sm font-medium first:border-l-0 hover:bg-muted", escuelaId === e.id && "bg-indigo text-primary-foreground hover:bg-indigo")}
                >
                  {e.siglas ?? e.id}
                </Link>
              ))}
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div role="img" aria-label={barras.map((b) => `${b.nombre}: ${b.n}`).join(", ")} className="flex gap-1">
            {barras.map((b, i) => (
              <div key={b.nombre} className="flex min-w-0 flex-col gap-2" style={{ flex: `${Math.max(b.n, 0.6)} 1 0` }}>
                <span className={cn("text-2xl font-bold tabular-nums font-display", b.n === max && b.n > 0 && "text-cochinilla")}>{b.n}</span>
                <span className={cn("pallay-seg relative h-12", b.n > 0 ? `pallay-m${i % 3}` : "")} data-estado={b.n > 0 ? "completada" : "pendiente"} style={{ ["--warp" as string]: "rgb(28 26 25 / 0.28)" }}>
                  {b.n === max && b.n > 0 && <span className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cochinilla ring-2 ring-card" />}
                </span>
                <span className="text-xs leading-tight text-muted-foreground">{b.nombre}</span>
              </div>
            ))}
          </div>
        </CardContent>
        {top.length > 0 && (
          <CardFooter className="gap-2 border-t text-sm">
            <TriangleAlert className="size-4 text-cochinilla" />
            <span><span className="font-medium">{top.map((t) => t.nombre).join(" y ")}</span> <span className="text-muted-foreground">concentra{top.length > 1 ? "n" : ""} {top.reduce((s, t) => s + t.n, 0)} de los {totalCurso} expedientes en curso.</span></span>
          </CardFooter>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Estado de los expedientes</CardTitle><CardDescription>{total} expedientes en total</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={estados.map((e) => `${e.label} ${e.n}`).join(", ")}>
              {estados.filter((e) => e.n > 0).map((e) => <span key={e.label} className={e.color} style={{ flex: e.n }} />)}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {estados.map((e) => (
                <div key={e.label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2"><span className={cn("size-2 rounded-sm", e.color)} />{e.label}</span>
                  <span className="font-medium tabular-nums">{e.n}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tiempos promedio</CardTitle><CardDescription>La marca de cochinilla indica la meta institucional</CardDescription></CardHeader>
          <CardContent className="flex flex-col divide-y">
            {tiempos.map((t) => {
              const escala = Math.max(t.meta * 2, t.valor ?? 0);
              return (
                <div key={t.label} className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex justify-between gap-2 text-sm">
                    <span>{t.label} <span className="text-muted-foreground">· ítem {t.item}</span></span>
                    <span className="font-medium tabular-nums">{t.valor === null ? "—" : `${num(t.valor, 1)} días`}</span>
                  </div>
                  <div className="relative h-2 rounded-full bg-muted">
                    <span className="absolute inset-y-0 left-0 rounded-full bg-indigo" style={{ width: `${((t.valor ?? 0) / escala) * 100}%` }} />
                    <span className="absolute -top-1 h-4 w-0.5 rounded bg-cochinilla" style={{ left: `${(t.meta / escala) * 100}%` }} aria-label={`Meta ${t.meta} días`} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Requieren atención</CardTitle>
          <CardDescription>Expedientes sin actividad en más de {METAS.diasSinActividad} días</CardDescription>
          <CardAction><Link href="/secretaria/expedientes?v=inactivos" className={buttonVariants({ variant: "outline", size: "sm" })}>Ver todos</Link></CardAction>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="pl-4">Expediente</TableHead>
                  <TableHead>Estudiante</TableHead>
                  <TableHead>Etapa</TableHead>
                  <TableHead>Escuela</TableHead>
                  <TableHead className="pr-4 text-right">Sin actividad</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {atencion.length === 0 && <TableRow><TableCell colSpan={5} className="h-20 text-center text-muted-foreground">Todos los expedientes tienen actividad reciente.</TableCell></TableRow>}
                {atencion.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="pl-4"><Link href={`/secretaria/expedientes/${e.id}`} className="font-mono text-sm font-semibold text-indigo underline decoration-indigo/25 underline-offset-4 hover:decoration-indigo">{e.codigo}</Link></TableCell>
                    <TableCell className="font-medium">{e.estudiante?.apellidos}, {e.estudiante?.nombres}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1.5">
                        <span>{e.etapas.find((x) => x.estado === "en_curso")?.etapa.nombre ?? "—"}</span>
                        <Pallay tamano="sm" sobre="claro" etapas={[...e.etapas].sort((a, b) => a.etapa.orden - b.etapa.orden).map((x) => ({ nombre: x.etapa.nombre, estado: x.estado as "pendiente" | "en_curso" | "completada" }))} observada={e.estado === "observado"} />
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="secondary">{e.escuela?.siglas}</Badge></TableCell>
                    <TableCell className="pr-4 text-right font-medium tabular-nums">{diasEntre(e.updated_at)} días</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
