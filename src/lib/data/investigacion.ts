import { createClient } from "@/lib/supabase/server";
import { calcularPuntajes, nivel, BAREMO_POR_DEFECTO, type Puntajes, type Nivel } from "@/lib/indicadores/puntaje";
import { DIMENSIONES } from "@/lib/indicadores/ficha";
import type { Baremo, Dimension, Medicion, Momento } from "@/types/dominio";

export type MedicionCalculada = Medicion & {
  codigo: string;
  puntajes: Puntajes;
  niveles: Record<Dimension | "general", Nivel | null>;
};

export type ClaveDim = Dimension | "general";
export const CLAVES_DIM: ClaveDim[] = [...DIMENSIONES.map((d) => d.clave), "general"];
export const NOMBRE_DIM: Record<ClaveDim, string> = {
  ...(Object.fromEntries(DIMENSIONES.map((d) => [d.clave, d.nombre])) as Record<Dimension, string>),
  general: "Proceso de titulación (general)",
};

export async function getBaremos(): Promise<Record<ClaveDim, Baremo>> {
  const supabase = await createClient();
  const { data } = await supabase.from("baremos").select("*");
  const mapa = Object.fromEntries(((data ?? []) as Baremo[]).map((b) => [b.dimension, b]));
  return Object.fromEntries(
    CLAVES_DIM.map((d) => [d, mapa[d] ?? { dimension: d, ...BAREMO_POR_DEFECTO }]),
  ) as Record<ClaveDim, Baremo>;
}

export async function getMediciones(): Promise<Record<Momento, MedicionCalculada[]>> {
  const supabase = await createClient();
  const [{ data }, baremos] = await Promise.all([
    supabase.from("mediciones").select("*, expediente:expedientes(codigo)").order("created_at"),
    getBaremos(),
  ]);
  const res: Record<Momento, MedicionCalculada[]> = { pretest: [], postest: [] };
  for (const m of (data ?? []) as (Medicion & { expediente: { codigo: string } })[]) {
    const puntajes = calcularPuntajes(m);
    const niveles = Object.fromEntries(CLAVES_DIM.map((d) => [d, nivel(puntajes[d], baremos[d])])) as MedicionCalculada["niveles"];
    res[m.momento].push({ ...m, codigo: m.expediente.codigo, puntajes, niveles });
  }
  for (const k of ["pretest", "postest"] as const) res[k].sort((a, b) => a.codigo.localeCompare(b.codigo));
  return res;
}
