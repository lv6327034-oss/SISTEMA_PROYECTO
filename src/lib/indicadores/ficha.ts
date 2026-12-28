import type { Dimension, Indicadores } from "@/types/dominio";

export type ClaveIndicador = keyof Indicadores;
export type TipoIndicador = "binario" | "conteo" | "porcentaje" | "dias";

export type ItemFicha = {
  clave: ClaveIndicador;
  n: number;
  dimension: Dimension;
  texto: string;
  tipo: TipoIndicador;
  unidad?: string;
};

/** Ítems de la Ficha de análisis documental (Anexo 3), en el mismo orden. */
export const ITEMS_FICHA: ItemFicha[] = [
  { clave: "i1", n: 1, dimension: "requisitos", tipo: "binario", texto: "El expediente cumple los requisitos institucionales establecidos" },
  { clave: "i2", n: 2, dimension: "requisitos", tipo: "conteo", unidad: "requisitos", texto: "Número de requisitos pendientes de presentación" },
  { clave: "i3", n: 3, dimension: "requisitos", tipo: "binario", texto: "El expediente presenta observaciones documentarias" },
  { clave: "i4", n: 4, dimension: "requisitos", tipo: "porcentaje", unidad: "%", texto: "Porcentaje de requisitos cumplidos respecto del total exigido" },
  { clave: "i5", n: 5, dimension: "documental", tipo: "conteo", unidad: "documentos", texto: "Número de documentos registrados en el expediente o sistema" },
  { clave: "i6", n: 6, dimension: "documental", tipo: "conteo", unidad: "documentos", texto: "Número de documentos revisados o validados" },
  { clave: "i7", n: 7, dimension: "documental", tipo: "conteo", unidad: "documentos", texto: "Número de documentos observados" },
  { clave: "i8", n: 8, dimension: "documental", tipo: "dias", unidad: "días", texto: "Tiempo empleado en la revisión documental" },
  { clave: "i9", n: 9, dimension: "seguimiento", tipo: "binario", texto: "El estado del trámite se encuentra actualizado en el registro o sistema" },
  { clave: "i10", n: 10, dimension: "seguimiento", tipo: "conteo", unidad: "notificaciones", texto: "Número de notificaciones emitidas durante el trámite" },
  { clave: "i11", n: 11, dimension: "seguimiento", tipo: "dias", unidad: "días", texto: "Tiempo de respuesta ante solicitudes u observaciones" },
  { clave: "i12", n: 12, dimension: "seguimiento", tipo: "conteo", unidad: "procedimientos", texto: "Número de procedimientos pendientes de atención" },
  { clave: "i13", n: 13, dimension: "culminacion", tipo: "binario", texto: "El expediente ha completado satisfactoriamente el procedimiento" },
  { clave: "i14", n: 14, dimension: "culminacion", tipo: "binario", texto: "El título profesional o técnico ha sido emitido" },
  { clave: "i15", n: 15, dimension: "culminacion", tipo: "porcentaje", unidad: "%", texto: "Porcentaje de etapas administrativas completadas" },
  { clave: "i16", n: 16, dimension: "culminacion", tipo: "dias", unidad: "días", texto: "Tiempo total transcurrido para culminar el proceso de titulación" },
];

export const DIMENSIONES: { clave: Dimension; nombre: string; letra: string }[] = [
  { clave: "requisitos", nombre: "Cumplimiento de requisitos", letra: "A" },
  { clave: "documental", nombre: "Gestión documental", letra: "B" },
  { clave: "seguimiento", nombre: "Seguimiento del trámite", letra: "C" },
  { clave: "culminacion", nombre: "Culminación del proceso", letra: "D" },
];

export const CLAVES_INDICADORES = ITEMS_FICHA.map((i) => i.clave);
