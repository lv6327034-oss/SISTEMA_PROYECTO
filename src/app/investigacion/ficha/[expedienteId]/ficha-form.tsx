"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Copy, Info } from "lucide-react";
import { guardarFicha } from "../../actions";
import { DIMENSIONES, ITEMS_FICHA, type ItemFicha } from "@/lib/indicadores/ficha";
import { BAREMO_POR_DEFECTO, calcularPuntajes, etiquetaNivel, nivel } from "@/lib/indicadores/puntaje";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { num } from "@/lib/formato";
import type { Baremo, Indicadores, Medicion, Momento } from "@/types/dominio";

type Valores = Record<keyof Indicadores, string>;
const aTexto = (v: number | null | undefined) => (v === null || v === undefined ? "" : String(Number(v)));

export function FichaForm({
  expedienteId,
  momento,
  medicion,
  sistema,
  hoy,
  evaluadorPorDefecto,
  baremo,
  siguienteHref,
}: {
  expedienteId: string;
  momento: Momento;
  medicion: Medicion | null;
  sistema: Indicadores | null;
  hoy: string;
  evaluadorPorDefecto: string;
  baremo?: Baremo;
  siguienteHref?: string;
}) {
  const [estado, accion] = useActionState(guardarFicha, undefined);
  const [valores, setValores] = useState<Valores>(
    () => Object.fromEntries(ITEMS_FICHA.map((i) => [i.clave, aTexto(medicion?.[i.clave])])) as Valores,
  );
  const set = (k: keyof Indicadores, v: string) => setValores((x) => ({ ...x, [k]: v }));
  const copiar = () => sistema && setValores(Object.fromEntries(ITEMS_FICHA.map((i) => [i.clave, aTexto(sistema[i.clave])])) as Valores);

  const ind = useMemo(
    () => Object.fromEntries(ITEMS_FICHA.map((i) => [i.clave, valores[i.clave] === "" ? null : Number(valores[i.clave])])) as Indicadores,
    [valores],
  );
  const puntajes = calcularPuntajes(ind);
  const conDato = ITEMS_FICHA.filter((i) => valores[i.clave] !== "").length;
  const b = baremo ?? { dimension: "general" as const, ...BAREMO_POR_DEFECTO };
  const nivelGeneral = nivel(puntajes.general, b);

  return (
    <form action={accion} className="flex flex-wrap items-start gap-4">
      <input type="hidden" name="expediente_id" value={expedienteId} />
      <input type="hidden" name="momento" value={momento} />
      {ITEMS_FICHA.map((i) => <input key={i.clave} type="hidden" name={i.clave} value={valores[i.clave]} />)}

      <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-4">
        <Card className="gap-4">
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2"><Label htmlFor="fecha">Fecha de evaluación</Label><Input id="fecha" name="fecha" type="date" defaultValue={medicion?.fecha ?? hoy} required /></div>
            <div className="grid gap-2"><Label htmlFor="evaluador">Responsable de evaluación</Label><Input id="evaluador" name="evaluador" defaultValue={medicion?.evaluador ?? evaluadorPorDefecto} /></div>
          </CardContent>
        </Card>

        {sistema && (
          <Alert className="has-data-[slot=alert-action]:pr-48 max-sm:has-data-[slot=alert-action]:pr-4">
            <Info />
            <AlertTitle>Deja vacío lo que no puedas verificar</AlertTitle>
            <AlertDescription>Se guarda como “Sin dato”, no como 0. Bajo cada campo ves el valor que calcula el sistema hoy.</AlertDescription>
            <AlertAction className="top-1/2 right-3 -translate-y-1/2 max-sm:static max-sm:mt-2 max-sm:translate-y-0">
              <Button type="button" variant="outline" size="sm" onClick={copiar}><Copy />Copiar del sistema</Button>
            </AlertAction>
          </Alert>
        )}

        {DIMENSIONES.map((d) => {
          const items = ITEMS_FICHA.filter((i) => i.dimension === d.clave);
          return (
            <Card key={d.clave} className="gap-4">
              <CardHeader>
                <CardTitle>{d.letra}. {d.nombre}</CardTitle>
                <CardDescription>Ítems {items[0].n}–{items.at(-1)!.n}</CardDescription>
                <CardAction><Badge variant="outline">{items.filter((i) => valores[i.clave] !== "").length} de {items.length}</Badge></CardAction>
              </CardHeader>
              <CardContent className="divide-y">
                {items.map((it) => (
                  <Item key={it.clave} it={it} valor={valores[it.clave]} onChange={(v) => set(it.clave, v)} sistema={sistema?.[it.clave]} />
                ))}
              </CardContent>
            </Card>
          );
        })}

        <Card className="gap-4">
          <CardContent className="grid gap-2">
            <Label htmlFor="observaciones">Observaciones del evaluador</Label>
            <Textarea id="observaciones" name="observaciones" defaultValue={medicion?.observaciones ?? ""} placeholder="Fuente de verificación, criterios aplicados, datos faltantes…" />
          </CardContent>
        </Card>
      </div>

      <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 lg:sticky lg:top-4">
        <Card className="gap-4">
          <CardHeader>
            <CardTitle>Vista previa</CardTitle>
            <CardDescription>{conDato} de {ITEMS_FICHA.length} ítems con dato</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {DIMENSIONES.map((d) => (
              <div key={d.clave} className="grid gap-1.5">
                <div className="flex justify-between gap-2 text-sm"><span>{d.nombre}</span><span className="font-medium tabular-nums">{num(puntajes[d.clave], 1)}</span></div>
                <Progress value={puntajes[d.clave] ?? 0} aria-label={d.nombre} />
              </div>
            ))}
          </CardContent>
          <CardFooter className="justify-between border-t">
            <span className="text-sm font-medium">Puntaje general</span>
            <span className="flex items-center gap-2">
              <span className="text-xl font-semibold tabular-nums">{num(puntajes.general, 1)}</span>
              {nivelGeneral && <Badge variant={nivelGeneral === 1 ? "destructive" : nivelGeneral === 3 ? "default" : "secondary"}>{etiquetaNivel(nivelGeneral, b)}</Badge>}
            </span>
          </CardFooter>
        </Card>
        <FormError mensaje={estado?.error} />
        <SubmitButton className="w-full" pendiente="Guardando…">Guardar ficha de {momento}</SubmitButton>
        {siguienteHref && <Link href={siguienteHref} className={buttonVariants({ variant: "outline", className: "w-full" })}>Siguiente sin ficha<ArrowRight /></Link>}
        <p className="text-center text-xs text-muted-foreground">Baremo vigente: {b.etiqueta_bajo} &lt; {b.corte_medio} ≤ {b.etiqueta_medio} &lt; {b.corte_alto} ≤ {b.etiqueta_alto}</p>
      </aside>
    </form>
  );
}

function Item({ it, valor, onChange, sistema }: { it: ItemFicha; valor: string; onChange: (v: string) => void; sistema?: number | null }) {
  const id = `item-${it.clave}`;
  const sis = sistema === undefined ? null : sistema === null ? "sin dato" : it.tipo === "binario" ? (Number(sistema) ? "Sí" : "No") : num(Number(sistema), Number.isInteger(Number(sistema)) ? 0 : 2);
  return (
    <div className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[28px_minmax(0,1fr)_260px] md:items-start">
      <Badge variant="outline" className="h-6 w-7 justify-center tabular-nums">{it.n}</Badge>
      <p id={`${id}-l`} className="text-sm md:pt-0.5">{it.texto}</p>
      <div className="flex flex-col gap-1.5">
        {it.tipo === "binario" ? (
          <RadioGroup
            aria-labelledby={`${id}-l`}
            value={valor === "" ? "sd" : valor}
            onValueChange={(v) => onChange(v === "sd" ? "" : String(v))}
            className="flex h-9 flex-wrap items-center gap-4"
          >
            {[["1", "Sí"], ["0", "No"], ["sd", "Sin dato"]].map(([v, l]) => (
              <label key={v} className="flex cursor-pointer items-center gap-2 text-sm">
                <RadioGroupItem value={v} />
                {l}
              </label>
            ))}
          </RadioGroup>
        ) : (
          <div className="flex h-9 items-stretch overflow-hidden rounded-md border shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
            <input
              id={id}
              type="number"
              min={0}
              max={it.tipo === "porcentaje" ? 100 : undefined}
              step={it.tipo === "conteo" ? 1 : 0.01}
              value={valor}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Sin dato"
              aria-labelledby={`${id}-l`}
              className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
            />
            <span className="flex items-center border-l bg-muted/50 px-3 text-[13px] text-muted-foreground">{it.unidad}</span>
          </div>
        )}
        {sis !== null && <span className="text-[13px] text-muted-foreground">Sistema hoy: <span className="font-medium text-foreground">{sis}</span></span>}
      </div>
    </div>
  );
}
