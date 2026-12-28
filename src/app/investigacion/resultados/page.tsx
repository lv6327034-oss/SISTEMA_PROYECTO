import { Download, TrendingDown } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { CLAVES_DIM, NOMBRE_DIM, getBaremos, getMediciones, type ClaveDim } from "@/lib/data/investigacion";
import { etiquetaNivel } from "@/lib/indicadores/puntaje";
import { wilcoxon } from "@/lib/estadistica/wilcoxon";
import { descriptiva } from "@/lib/estadistica/descriptiva";
import { num } from "@/lib/formato";
import { PageHeader } from "@/components/page-header";
import { EstadoBadge } from "@/components/estado-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InvestigacionNav } from "../_nav";
import { BaremoFila } from "./baremo-form";
import type { Baremo } from "@/types/dominio";

export const metadata = { title: "Resultados" };

type Nivel = { etiqueta: string; pre: number; post: number };

/** Barras agrupadas pretest (gris) vs postest (negro), en % de expedientes. */
function BarrasNivel({ niveles, alto = 240, eje = true }: { niveles: Nivel[]; alto?: number; eje?: boolean }) {
  const tope = Math.max(20, Math.ceil(Math.max(...niveles.flatMap((n) => [n.pre, n.post])) / 20) * 20);
  const marcas = Array.from({ length: tope / 20 }, (_, i) => tope - i * 20);
  return (
    <div role="img" aria-label={niveles.map((n) => `${n.etiqueta}: pretest ${Math.round(n.pre)}%, postest ${Math.round(n.post)}%`).join("; ")}>
      <div className={`relative grid grid-cols-3 items-end gap-6 ${eje ? "pl-9" : ""}`} style={{ height: alto }}>
        {eje && marcas.map((m) => (
          <div key={m} className="pointer-events-none absolute inset-x-0 border-t border-dashed" style={{ top: `${((tope - m) / tope) * 100}%` }}>
            <span className="absolute -top-2.5 left-0 text-xs text-muted-foreground">{m}%</span>
          </div>
        ))}
        {niveles.map((n) => (
          <div key={n.etiqueta} className="relative z-10 flex h-full items-end justify-center gap-1.5">
            {[["pre", n.pre, "bg-[#cfc7b8]"], ["post", n.post, "bg-indigo"]].map(([k, v, c]) => (
              <div key={k as string} className="flex h-full w-2/5 max-w-11 flex-col items-center justify-end gap-1">
                <span className="text-[11px] font-medium text-muted-foreground tabular-nums">{Math.round(v as number)}%</span>
                <span className={`w-full rounded-t-[4px] ${c}`} style={{ height: `${((v as number) / tope) * 100}%` }} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={`grid grid-cols-3 gap-6 border-t pt-2 text-center text-xs text-muted-foreground ${eje ? "pl-9" : ""}`}>
        {niveles.map((n) => <span key={n.etiqueta}>{n.etiqueta}</span>)}
      </div>
    </div>
  );
}

const Leyenda = () => (
  <div className="flex items-center gap-4 text-[13px]">
    <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-[#cfc7b8]" />Pretest</span>
    <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-indigo" />Postest</span>
  </div>
);

const pval = (p: number | null) => (p === null ? "—" : p < 0.001 ? "< 0.001" : num(p, 3));
const plabel = (p: number | null) => (p !== null && p < 0.001 ? "p < 0.001" : `p = ${pval(p)}`);

export default async function ResultadosPage() {
  const perfil = await requireRol("secretaria", "director");
  const [med, baremos] = await Promise.all([getMediciones(), getBaremos()]);
  const preMap = new Map(med.pretest.map((m) => [m.expediente_id, m]));
  const pares = med.postest.filter((m) => preMap.has(m.expediente_id)).map((post) => ({ pre: preMap.get(post.expediente_id)!, post }));

  const niveles = (d: ClaveDim, b: Baremo): Nivel[] =>
    ([1, 2, 3] as const).map((n) => ({
      etiqueta: etiquetaNivel(n, b),
      pre: med.pretest.length ? (100 * med.pretest.filter((m) => m.niveles[d] === n).length) / med.pretest.length : 0,
      post: med.postest.length ? (100 * med.postest.filter((m) => m.niveles[d] === n).length) / med.postest.length : 0,
    }));

  const pruebas = CLAVES_DIM.map((d, i) => {
    const validos = pares.filter((p) => p.pre.puntajes[d] !== null && p.post.puntajes[d] !== null);
    const r = wilcoxon(validos.map((p) => p.pre.puntajes[d]!), validos.map((p) => p.post.puntajes[d]!));
    return { d, codigo: d === "general" ? "HG" : `HE${i + 1}`, n: validos.length, r };
  });
  const hg = pruebas.find((p) => p.d === "general")!;
  const he = pruebas.filter((p) => p.d !== "general");
  const gen = niveles("general", baremos.general);
  const sinDatos = pares.length === 0;

  return (
    <>
      <PageHeader titulo="Investigación" descripcion={`Resultados pretest–postest · ${pares.length} pares completos · α = 0,05`}>
        <a href="/investigacion/exportar" className={buttonVariants({ variant: "outline" })}><Download />Exportar para SPSS</a>
      </PageHeader>

      <InvestigacionNav activo="resultados" />

      {sinDatos ? (
        <Card><CardContent className="py-6 text-center text-sm text-muted-foreground">Aún no hay pares pretest–postest. Registra las fichas en la pestaña Mediciones.</CardContent></Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))]">
            <Card className="gap-4">
              <CardHeader>
                <CardDescription>Hipótesis general</CardDescription>
                <CardTitle className="text-xl">{hg.r.p !== null && hg.r.p < 0.05 ? "Se rechaza H₀" : "No se rechaza H₀"}</CardTitle>
                <CardAction><Badge>{plabel(hg.r.p)}</Badge></CardAction>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1 text-sm">
                <span className="font-medium">Efecto sobre el proceso de titulación</span>
                <span className="font-mono text-muted-foreground">Z = {num(hg.r.z, 3)}</span>
              </CardFooter>
            </Card>
            {he.map((p) => (
              <Card key={p.d} className="gap-4">
                <CardHeader>
                  <CardDescription>{p.codigo}</CardDescription>
                  <CardTitle>{NOMBRE_DIM[p.d]}</CardTitle>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                  <Badge variant="outline">{plabel(p.r.p)}</Badge>
                  <span className="font-mono text-muted-foreground">Z = {num(p.r.z, 3)}</span>
                </CardFooter>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{NOMBRE_DIM.general}</CardTitle>
              <CardDescription>Expedientes por nivel, pretest frente a postest (n = {med.postest.length})</CardDescription>
              <CardAction><Leyenda /></CardAction>
            </CardHeader>
            <CardContent><BarrasNivel niveles={gen} /></CardContent>
            <CardFooter className="gap-2 border-t text-sm">
              <TrendingDown className="size-4" />
              <span>
                <span className="font-medium">El nivel {gen[0].etiqueta.toLowerCase()} pasó de {Math.round(gen[0].pre)}% a {Math.round(gen[0].post)}%.</span>{" "}
                <span className="text-muted-foreground">{gen[1].etiqueta} y {gen[2].etiqueta.toLowerCase()} suman {Math.round(gen[1].post + gen[2].post)}% en el postest.</span>
              </span>
            </CardFooter>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            {he.map((p) => (
              <Card key={p.d} className="gap-4">
                <CardHeader>
                  <CardTitle>{NOMBRE_DIM[p.d]}</CardTitle>
                  <CardDescription>{p.codigo} · Z = {num(p.r.z, 3)} · {plabel(p.r.p)}</CardDescription>
                </CardHeader>
                <CardContent><BarrasNivel niveles={niveles(p.d, baremos[p.d])} alto={150} eje={false} /></CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Prueba de rangos con signo de Wilcoxon</CardTitle>
              <CardDescription>Vista previa. Confirma los valores oficiales en SPSS con el archivo exportado.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader className="bg-muted">
                    <TableRow>
                      <TableHead className="pl-4">Hip.</TableHead>
                      <TableHead>Dimensión</TableHead>
                      <TableHead className="text-right">N</TableHead>
                      <TableHead className="text-right">Rangos − / +</TableHead>
                      <TableHead className="text-right">Media pre → post</TableHead>
                      <TableHead className="text-right">Z</TableHead>
                      <TableHead className="text-right">Sig. (p)</TableHead>
                      <TableHead className="pr-4">Decisión</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pruebas.map((p) => {
                      const a = descriptiva(med.pretest.map((m) => m.puntajes[p.d]).filter((x): x is number => x !== null));
                      const b = descriptiva(med.postest.map((m) => m.puntajes[p.d]).filter((x): x is number => x !== null));
                      const rechaza = p.r.p !== null && p.r.p < 0.05;
                      return (
                        <TableRow key={p.d}>
                          <TableCell className="pl-4 font-medium">{p.codigo}</TableCell>
                          <TableCell>{NOMBRE_DIM[p.d]}</TableCell>
                          <TableCell className="text-right tabular-nums">{p.n}</TableCell>
                          <TableCell className="text-right tabular-nums">{p.r.rangosNegativos.n} / {p.r.rangosPositivos.n}</TableCell>
                          <TableCell className="text-right tabular-nums">{num(a.media, 1)} → {num(b.media, 1)}</TableCell>
                          <TableCell className="text-right font-mono text-[13px]">{num(p.r.z, 3)}</TableCell>
                          <TableCell className="text-right font-mono text-[13px]">{pval(p.r.p)}</TableCell>
                          <TableCell className="pr-4">{rechaza ? <EstadoBadge estado="aprobado" label="Se rechaza H₀" /> : <EstadoBadge estado="pendiente" label="No se rechaza H₀" />}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Baremos</CardTitle>
          <CardDescription>Puntos de corte sobre el puntaje 0–100 de cada dimensión{perfil.rol === "director" ? " · editables por Dirección" : ""}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="pl-4">Dimensión</TableHead>
                  <TableHead>Nivel 1</TableHead>
                  <TableHead>Desde</TableHead>
                  <TableHead>Nivel 2</TableHead>
                  <TableHead>Desde</TableHead>
                  <TableHead>Nivel 3</TableHead>
                  {perfil.rol === "director" && <TableHead className="pr-4"><span className="sr-only">Guardar</span></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {CLAVES_DIM.map((d) =>
                  perfil.rol === "director" ? (
                    <BaremoFila key={d} baremo={baremos[d]} nombre={NOMBRE_DIM[d]} />
                  ) : (
                    <TableRow key={d}>
                      <TableCell className="pl-4 font-medium">{NOMBRE_DIM[d]}</TableCell>
                      <TableCell>{baremos[d].etiqueta_bajo}</TableCell>
                      <TableCell className="tabular-nums">{baremos[d].corte_medio}</TableCell>
                      <TableCell>{baremos[d].etiqueta_medio}</TableCell>
                      <TableCell className="tabular-nums">{baremos[d].corte_alto}</TableCell>
                      <TableCell>{baremos[d].etiqueta_alto}</TableCell>
                    </TableRow>
                  ),
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
