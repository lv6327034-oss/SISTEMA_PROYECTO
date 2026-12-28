import { Fragment } from "react";
import Link from "next/link";
import { MessageSquare, Upload } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { getMiExpediente } from "@/lib/data/expediente";
import { fecha } from "@/lib/formato";
import { PageHeader } from "@/components/page-header";
import { EstadoBadge, EstadoIcono } from "@/components/estado-badge";
import { LinkTabs } from "@/components/link-tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SinExpediente } from "../_components/sin-expediente";
import type { EstadoRequisito } from "@/types/dominio";

export const metadata = { title: "Requisitos" };

const FILTROS: Record<string, (e: EstadoRequisito) => boolean> = {
  todos: () => true,
  atender: (e) => e === "pendiente" || e === "observado",
  revision: (e) => e === "presentado",
  aprobados: (e) => e === "aprobado",
};

/** Dimensión 1 · Cumplimiento de requisitos: lista de verificación digital. */
export default async function RequisitosPage({ searchParams }: PageProps<"/estudiante/requisitos">) {
  const perfil = await requireRol("estudiante");
  const exp = await getMiExpediente(perfil.id);
  if (!exp) return <SinExpediente />;

  const sp = await searchParams;
  const f = typeof sp.f === "string" && sp.f in FILTROS ? sp.f : "todos";
  const cuenta = (k: string) => exp.requisitos.filter((q) => FILTROS[k](q.estado)).length;
  const aprobados = cuenta("aprobados");
  const pct = exp.requisitos.length ? Math.round((aprobados / exp.requisitos.length) * 100) : 0;
  const obsPorReq = new Map(exp.observaciones.filter((o) => !o.resuelta_at && o.requisito_id).map((o) => [o.requisito_id!, o]));
  const filas = exp.requisitos.filter((q) => FILTROS[f](q.estado));
  const cerrado = exp.estado === "culminado" || exp.estado === "titulado";

  return (
    <>
      <PageHeader titulo="Requisitos" descripcion="Lo que exige tu escuela para titularte. Se actualiza en cuanto Secretaría revisa.">
        {!cerrado && <Link href="/estudiante/documentos" className={buttonVariants()}><Upload />Subir documento</Link>}
      </PageHeader>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle>{aprobados} de {exp.requisitos.length} requisitos aprobados</CardTitle>
          <CardDescription>Todos los obligatorios deben estar aprobados para pasar a la revisión documental</CardDescription>
          <CardAction className="text-2xl font-semibold tabular-nums">{pct}%</CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Progress value={pct} aria-label="Requisitos aprobados" />
          <div className="flex flex-wrap gap-5 text-[13px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><EstadoIcono estado="aprobado" />{aprobados} aprobados</span>
            <span className="flex items-center gap-1.5"><EstadoIcono estado="presentado" />{cuenta("revision")} en revisión</span>
            <span className="flex items-center gap-1.5"><EstadoIcono estado="observado" />{exp.requisitos.filter((q) => q.estado === "observado").length} observados</span>
            <span className="flex items-center gap-1.5"><EstadoIcono estado="pendiente" />{exp.requisitos.filter((q) => q.estado === "pendiente").length} pendientes</span>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <LinkTabs
          label="Filtrar requisitos"
          tabs={[
            { href: "?f=todos", label: "Todos", activo: f === "todos", contador: exp.requisitos.length },
            { href: "?f=atender", label: "Por atender", activo: f === "atender", contador: cuenta("atender") },
            { href: "?f=revision", label: "En revisión", activo: f === "revision", contador: cuenta("revision") },
            { href: "?f=aprobados", label: "Aprobados", activo: f === "aprobados" },
          ]}
        />
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="pl-4">Requisito</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Actualizado</TableHead>
                <TableHead className="pr-4 text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filas.length === 0 && (
                <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No hay requisitos en esta vista.</TableCell></TableRow>
              )}
              {filas.map((q) => {
                const obs = obsPorReq.get(q.requisito_id);
                const subir = !cerrado && (q.estado === "pendiente" || q.estado === "observado");
                return (
                  <Fragment key={q.id}>
                    <TableRow>
                      <TableCell className="py-3 pl-4 whitespace-normal">
                        <div className="font-medium">{q.requisito.nombre}{!q.requisito.obligatorio && <span className="ml-1.5 font-normal text-muted-foreground">(opcional)</span>}</div>
                        {q.requisito.descripcion && <div className="text-[13px] text-muted-foreground">{q.requisito.descripcion}</div>}
                      </TableCell>
                      <TableCell><EstadoBadge estado={q.estado} /></TableCell>
                      <TableCell className="text-muted-foreground">{fecha(q.updated_at)}</TableCell>
                      <TableCell className="pr-4 text-right">
                        <Link
                          href={`/estudiante/documentos#req-${q.requisito_id}`}
                          className={buttonVariants({ variant: subir && q.estado === "observado" ? "default" : subir ? "outline" : "ghost", size: "sm" })}
                        >
                          {q.estado === "observado" ? "Subir corrección" : q.estado === "pendiente" ? "Subir" : "Ver"}
                        </Link>
                      </TableCell>
                    </TableRow>
                    {obs && (
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableCell colSpan={4} className="px-4 py-3 whitespace-normal">
                          <Alert variant="destructive">
                            <MessageSquare />
                            <AlertTitle>Observación de Secretaría · {fecha(obs.creada_at)}</AlertTitle>
                            <AlertDescription>{obs.texto}</AlertDescription>
                          </Alert>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}
