import type { Baremo, Dimension, Indicadores } from "@/types/dominio";
import { DIMENSIONES, ITEMS_FICHA, type ClaveIndicador } from "./ficha";

/**
 * Valores de referencia para convertir cada indicador a un puntaje 0–100.
 * AJUSTAR según los criterios aprobados para la tesis (ficha técnica, Anexo 4:
 * "Establecer previamente los puntos de corte para clasificar los resultados").
 */
export const REFERENCIAS = {
  requisitosTotales: 8, // ítem 2: n.° de requisitos exigidos
  diasRevisionMax: 10, // ítem 8: a partir de N días de revisión el puntaje es 0
  notificacionesRef: 10, // ítem 10: N notificaciones = puntaje máximo
  diasRespuestaMax: 10, // ítem 11
  etapasTotales: 6, // ítem 12
  diasProcesoMax: 180, // ítem 16
};

const pct = (x: number) => Math.max(0, Math.min(100, x));
const menorEsMejor = (v: number, max: number) => pct((1 - v / max) * 100);

type Regla = (v: number, todos: Indicadores) => number | null;

/** Regla de puntaje (0–100, mayor = mejor) para cada ítem. */
const REGLAS: Record<ClaveIndicador, Regla> = {
  i1: (v) => v * 100,
  i2: (v) => menorEsMejor(v, REFERENCIAS.requisitosTotales),
  i3: (v) => (1 - v) * 100,
  i4: (v) => pct(v),
  i5: (v) => pct((v / REFERENCIAS.requisitosTotales) * 100),
  i6: (v, t) => (t.i5 ? pct((v / t.i5) * 100) : 0),
  i7: (v, t) => (t.i5 ? menorEsMejor(v, t.i5) : null),
  i8: (v) => menorEsMejor(v, REFERENCIAS.diasRevisionMax),
  i9: (v) => v * 100,
  i10: (v) => pct((v / REFERENCIAS.notificacionesRef) * 100),
  i11: (v) => menorEsMejor(v, REFERENCIAS.diasRespuestaMax),
  i12: (v) => menorEsMejor(v, REFERENCIAS.etapasTotales),
  i13: (v) => v * 100,
  i14: (v) => v * 100,
  i15: (v) => pct(v),
  i16: (v) => menorEsMejor(v, REFERENCIAS.diasProcesoMax),
};

export function puntajeItem(clave: ClaveIndicador, ind: Indicadores): number | null {
  const v = ind[clave];
  if (v === null || v === undefined || Number.isNaN(Number(v))) return null;
  return REGLAS[clave](Number(v), ind);
}

const promedio = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

export type Puntajes = Record<Dimension | "general", number | null>;

/** Puntaje 0–100 por dimensión (promedio de sus ítems) y general (promedio de dimensiones). */
export function calcularPuntajes(ind: Indicadores): Puntajes {
  const res = {} as Puntajes;
  for (const d of DIMENSIONES) {
    const items = ITEMS_FICHA.filter((i) => i.dimension === d.clave);
    const p = promedio(items.map((i) => puntajeItem(i.clave, ind)));
    res[d.clave] = p === null ? null : Math.round(p * 100) / 100;
  }
  const g = promedio(DIMENSIONES.map((d) => res[d.clave]));
  res.general = g === null ? null : Math.round(g * 100) / 100;
  return res;
}

export type Nivel = 1 | 2 | 3;

export function nivel(puntaje: number | null, b: Pick<Baremo, "corte_medio" | "corte_alto">): Nivel | null {
  if (puntaje === null) return null;
  if (puntaje >= Number(b.corte_alto)) return 3;
  if (puntaje >= Number(b.corte_medio)) return 2;
  return 1;
}

export function etiquetaNivel(n: Nivel | null, b: Baremo): string {
  if (n === null) return "Sin dato";
  return n === 3 ? b.etiqueta_alto : n === 2 ? b.etiqueta_medio : b.etiqueta_bajo;
}

export const BAREMO_POR_DEFECTO: Omit<Baremo, "dimension"> = {
  etiqueta_bajo: "Bajo",
  etiqueta_medio: "Medio",
  etiqueta_alto: "Alto",
  corte_medio: 40,
  corte_alto: 70,
};
