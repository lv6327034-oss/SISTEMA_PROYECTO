import Link from "next/link";
import { Download } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getMediciones } from "@/lib/data/investigacion";
import { calcularPuntajes } from "@/lib/indicadores/puntaje";
import { diasEntre, fecha, num } from "@/lib/formato";
import { PageHeader } from "@/components/page-header";
import { EstadoBadge } from "@/components/estado-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InvestigacionNav } from "./_nav";
import { TomarMedicion } from "./tomar-medicion";
import type { Indicadores } from "@/types/dominio";

export const metadata = { title: "Investigación" };

export default async function InvestigacionPage({ searchParams }: PageProps<"/investigacion">) {
  await requireRol("secretaria", "director");
  const { guardado } = await searchParams;
  const supabase = await createClient();
  const [{ data: expedientes }, { data: indicadores }, med] = await Promise.all([
    supabase.from("expedientes").select("id, codigo, fecha_inicio").order("codigo"),
    supabase.from("v_indicadores_expediente").select("*"),
    getMediciones(),
  ]);
  const pre = new Map(med.pretest.map((m) => [m.expediente_id, m]));
  const post = new Map(med.postest.map((m) => [m.expediente_id, m]));
  const actual = new Map(((indicadores ?? []) as (Indicadores & { expediente_id: string })[]).map((i) => [i.expediente_id, calcularPuntajes(i).general]));
  const total = expedientes?.length ?? 0;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const inicio = (expedientes ?? []).map((e) => e.fecha_inicio).sort()[0];
  const siguiente = (expedientes ?? []).find((e) => !pre.has(e.id));

  return (
    <>
      <PageHeader titulo="Investigación" descripcion={`Ficha de análisis documental · diseño preexperimental pretest–postest · ${total} registros`}>
        <a href="/investigacion/exportar" className={buttonVariants({ variant: "outline" })}><Download />Exportar para SPSS</a>
      </PageHeader>

      <InvestigacionNav activo="mediciones" />

      {typeof guardado === "string" && (
        <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm">Ficha de {guardado} guardada.</p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="gap-4">
          <CardHeader>
            <CardTitle>1. Pretest manual</CardTitle>
            <CardAction><Badge variant="outline">{med.pretest.length} de {total}</Badge></CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">Registra la ficha de cada expediente con la información previa a la simulación.</p>
            <Progress value={pct(med.pretest.length)} aria-label="Avance del pretest" />
          </CardContent>
          <CardFooter>
            {siguiente ? (
              <Link href={`/investigacion/ficha/${siguiente.id}?momento=pretest`} className={buttonVariants({ variant: "outline", size: "sm" })}>Continuar con {siguiente.codigo}</Link>
            ) : (
              <EstadoBadge estado="completada" label="Pretest completo" />
            )}
          </CardFooter>
        </Card>
        <Card className="gap-4">
          <CardHeader>
            <CardTitle>2. Simulación</CardTitle>
            <CardAction><EstadoBadge estado="completada" label="Activa" /></CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">Estudiantes y Secretaría usan la plataforma. Los 16 indicadores se calculan solos.</p>
            <Progress value={100} aria-label="Simulación activa" />
          </CardContent>
          <CardFooter className="text-sm text-muted-foreground">{inicio ? `Desde el ${fecha(inicio)} · ${diasEntre(inicio)} días` : "Sin expedientes aún"}</CardFooter>
        </Card>
        <Card className="gap-4">
          <CardHeader>
            <CardTitle>3. Postest automático</CardTitle>
            <CardAction><Badge variant="outline">{med.postest.length} de {total}</Badge></CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">Guarda los indicadores actuales de todos los expedientes. Puedes corregir cada ficha después.</p>
            <Progress value={pct(med.postest.length)} aria-label="Avance del postest" />
          </CardContent>
          <CardFooter><TomarMedicion momento="postest" existentes={med.postest.length} /></CardFooter>
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Registros documentales</h2>
          <span className="text-sm text-muted-foreground">Puntaje de 0 a 100 · mayor es mejor</span>
        </div>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="w-12 pl-4">N.°</TableHead>
                <TableHead>Expediente</TableHead>
                <TableHead>Pretest</TableHead>
                <TableHead>Postest</TableHead>
                <TableHead className="text-right">Puntaje pre</TableHead>
                <TableHead className="text-right">Puntaje actual</TableHead>
                <TableHead className="pr-4"><span className="sr-only">Acciones</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(expedientes ?? []).map((e, i) => {
                const p = pre.get(e.id);
                const q = post.get(e.id);
                const ppre = p?.puntajes.general ?? null;
                const pact = actual.get(e.id) ?? null;
                return (
                  <TableRow key={e.id}>
                    <TableCell className="pl-4 text-muted-foreground tabular-nums">{i + 1}</TableCell>
                    <TableCell className="font-mono text-[13px]">{e.codigo}</TableCell>
                    <TableCell>{p ? <EstadoBadge estado="completada" label={`${fecha(p.fecha)} · ${p.origen}`} /> : <EstadoBadge estado="pendiente" />}</TableCell>
                    <TableCell>{q ? <EstadoBadge estado="completada" label={`${fecha(q.fecha)} · ${q.origen}`} /> : <span className="text-muted-foreground">Sin registrar</span>}</TableCell>
                    <TableCell className="text-right tabular-nums">{num(ppre, 1)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span className="font-medium">{num(pact, 1)}</span>
                      {ppre !== null && pact !== null && <span className="ml-1.5 text-xs text-muted-foreground">{pact >= ppre ? "+" : ""}{num(pact - ppre, 1)}</span>}
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <Link href={`/investigacion/ficha/${e.id}?momento=${p ? "postest" : "pretest"}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>{p ? "Ver ficha" : "Registrar"}</Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}
