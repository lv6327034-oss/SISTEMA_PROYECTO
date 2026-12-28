import Link from "next/link";
import { Download } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { diasEntre, fecha } from "@/lib/formato";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pallay } from "@/components/pallay";
import { EmitirForm } from "./emitir-form";

export const metadata = { title: "Títulos" };

type Est = { nombres: string; apellidos: string; dni: string | null } | null;
const ini = (e: Est) => `${e?.nombres.charAt(0) ?? ""}${e?.apellidos.charAt(0) ?? ""}`;

function Persona({ e, sub }: { e: Est; sub?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-indigo/10 text-[11px] font-semibold text-indigo">{ini(e)}</span>
      <div>
        <div className="font-medium">{e?.apellidos}, {e?.nombres}</div>
        {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
      </div>
    </div>
  );
}

/** Dimensión 4 · Culminación: emisión y registro de títulos. */
export default async function TitulosPage() {
  await requireRol("director");
  const supabase = await createClient();
  const [{ data: porEmitir }, { data: emitidos }] = await Promise.all([
    supabase
      .from("expedientes")
      .select("id, codigo, fecha_inicio, estudiante:profiles!expedientes_estudiante_id_fkey(nombres, apellidos, dni), etapas:expediente_etapas(estado, etapa:etapas(nombre, orden))")
      .eq("estado", "culminado")
      .order("updated_at"),
    supabase
      .from("titulos")
      .select("id, numero_registro, fecha_emision, expediente:expedientes(id, codigo, fecha_inicio, fecha_culminacion, estudiante:profiles!expedientes_estudiante_id_fkey(nombres, apellidos, dni))")
      .order("fecha_emision", { ascending: false }),
  ]);
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });

  return (
    <>
      <PageHeader titulo="Títulos" descripcion="Registro y emisión de títulos para expedientes que culminaron todas las etapas" />

      <Card>
        <CardHeader>
          <CardTitle>Listos para emitir</CardTitle>
          <CardDescription>Al emitir, el expediente pasa a Titulado y el egresado recibe un aviso</CardDescription>
          <CardAction><Badge>{porEmitir?.length ?? 0}</Badge></CardAction>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="pl-4">Egresado</TableHead>
                  <TableHead>Expediente</TableHead>
                  <TableHead className="text-right">Días</TableHead>
                  <TableHead className="pr-4 text-right">Registro del título</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(porEmitir ?? []).length === 0 && <TableRow><TableCell colSpan={4} className="h-20 text-center text-muted-foreground">No hay expedientes pendientes de emisión.</TableCell></TableRow>}
                {(porEmitir ?? []).map((e) => {
                  const est = e.estudiante as unknown as Est;
                  return (
                    <TableRow key={e.id}>
                      <TableCell className="pl-4">
                        <div className="flex flex-col gap-2">
                          <Persona e={est} sub={`DNI ${est?.dni ?? "—"}`} />
                          <Pallay tamano="sm" sobre="claro" etapas={[...((e.etapas as unknown as { estado: "pendiente" | "en_curso" | "completada"; etapa: { nombre: string; orden: number } }[]) ?? [])].sort((a, b) => a.etapa.orden - b.etapa.orden).map((x) => ({ nombre: x.etapa.nombre, estado: x.estado }))} />
                        </div>
                      </TableCell>
                      <TableCell><Link href={`/secretaria/expedientes/${e.id}`} className="font-mono text-sm font-semibold text-indigo underline decoration-indigo/25 underline-offset-4 hover:decoration-indigo">{e.codigo}</Link></TableCell>
                      <TableCell className="text-right tabular-nums">{diasEntre(e.fecha_inicio)}</TableCell>
                      <TableCell className="pr-4"><EmitirForm expedienteId={e.id} hoy={hoy} nombre={`${est?.nombres} ${est?.apellidos}`} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Títulos emitidos</CardTitle>
          <CardDescription>{emitidos?.length ?? 0} títulos registrados</CardDescription>
          <CardAction><Link href="/investigacion/exportar" className={buttonVariants({ variant: "outline", size: "sm" })}><Download />Exportar</Link></CardAction>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="pl-4">Registro</TableHead>
                  <TableHead>Egresado</TableHead>
                  <TableHead>Expediente</TableHead>
                  <TableHead>Emisión</TableHead>
                  <TableHead className="pr-4 text-right">Días de trámite</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(emitidos ?? []).map((t) => {
                  const x = t.expediente as unknown as { id: string; codigo: string; fecha_inicio: string; fecha_culminacion: string | null; estudiante: Est };
                  return (
                    <TableRow key={t.id}>
                      <TableCell className="pl-4 font-mono text-[13px] font-medium">{t.numero_registro}</TableCell>
                      <TableCell><Persona e={x.estudiante} /></TableCell>
                      <TableCell><Link href={`/secretaria/expedientes/${x.id}`} className="font-mono text-sm font-semibold text-indigo underline decoration-indigo/25 underline-offset-4 hover:decoration-indigo">{x.codigo}</Link></TableCell>
                      <TableCell className="text-muted-foreground">{fecha(t.fecha_emision)}</TableCell>
                      <TableCell className="pr-4 text-right tabular-nums">{diasEntre(x.fecha_inicio, x.fecha_culminacion)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
