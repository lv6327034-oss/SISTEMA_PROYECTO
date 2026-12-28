import * as XLSX from "xlsx";
import { getPerfil } from "@/lib/auth";
import { CLAVES_DIM, NOMBRE_DIM, getBaremos, getMediciones, type MedicionCalculada } from "@/lib/data/investigacion";
import { ITEMS_FICHA, DIMENSIONES } from "@/lib/indicadores/ficha";
import { etiquetaNivel } from "@/lib/indicadores/puntaje";

/** Base de datos pretest/postest en el formato del Anexo 6, lista para SPSS. */
export async function GET() {
  const perfil = await getPerfil();
  if (!perfil || perfil.rol === "estudiante") return new Response("No autorizado", { status: 403 });

  const [med, baremos] = await Promise.all([getMediciones(), getBaremos()]);

  const fila = (m: MedicionCalculada, i: number) => {
    const base: Record<string, string | number | null> = { "N°": i + 1, Expediente: m.codigo, Fecha: m.fecha, Origen: m.origen };
    for (const it of ITEMS_FICHA) base[`I${it.n}`] = m[it.clave] === null ? null : Number(m[it.clave]);
    DIMENSIONES.forEach((d, k) => {
      base[`D${k + 1}_puntaje`] = m.puntajes[d.clave];
    });
    base["VD_puntaje"] = m.puntajes.general;
    DIMENSIONES.forEach((d, k) => {
      base[`D${k + 1}_nivel`] = m.niveles[d.clave];
    });
    base["VD_nivel"] = m.niveles.general;
    return base;
  };

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(med.pretest.map(fila)), "PRE TEST");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(med.postest.map(fila)), "POST TEST");

  // Formato ancho (una fila por expediente) para pruebas de muestras relacionadas en SPSS
  const postMap = new Map(med.postest.map((m) => [m.expediente_id, m]));
  const pareado = med.pretest
    .filter((m) => postMap.has(m.expediente_id))
    .map((pre, i) => {
      const post = postMap.get(pre.expediente_id)!;
      const r: Record<string, string | number | null> = { "N°": i + 1, Expediente: pre.codigo };
      CLAVES_DIM.forEach((d, k) => {
        const tag = d === "general" ? "VD" : `D${k + 1}`;
        r[`${tag}_pre`] = pre.puntajes[d];
        r[`${tag}_post`] = post.puntajes[d];
      });
      return r;
    });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pareado), "PAREADO");

  const leyenda = [
    ...ITEMS_FICHA.map((it) => ({ Variable: `I${it.n}`, Descripción: it.texto, Tipo: it.tipo, Unidad: it.unidad ?? "" })),
    ...DIMENSIONES.map((d, k) => ({ Variable: `D${k + 1}`, Descripción: d.nombre, Tipo: "puntaje 0–100 / nivel 1–3", Unidad: "" })),
    { Variable: "VD", Descripción: "Proceso de titulación (general)", Tipo: "puntaje 0–100 / nivel 1–3", Unidad: "" },
    ...CLAVES_DIM.map((d) => ({
      Variable: `Niveles ${NOMBRE_DIM[d]}`,
      Descripción: `1 = ${etiquetaNivel(1, baremos[d])} (< ${baremos[d].corte_medio}); 2 = ${etiquetaNivel(2, baremos[d])}; 3 = ${etiquetaNivel(3, baremos[d])} (≥ ${baremos[d].corte_alto})`,
      Tipo: "ordinal",
      Unidad: "",
    })),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(leyenda), "LEYENDA");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
  const fecha = new Date().toISOString().slice(0, 10);
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="base-datos-titulacion-${fecha}.xlsx"`,
    },
  });
}
