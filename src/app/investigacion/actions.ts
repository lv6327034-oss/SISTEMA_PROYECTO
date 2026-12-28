"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRol } from "@/lib/auth";
import { ITEMS_FICHA } from "@/lib/indicadores/ficha";

export type Resultado = { ok?: boolean; error?: string; mensaje?: string } | undefined;

const momentoSchema = z.enum(["pretest", "postest"]);

export async function tomarMedicion(_: Resultado, formData: FormData): Promise<Resultado> {
  const perfil = await requireRol("secretaria", "director");
  const momento = momentoSchema.safeParse(formData.get("momento"));
  if (!momento.success) return { error: "Momento no válido" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("tomar_medicion", {
    p_momento: momento.data,
    p_evaluador: `${perfil.nombres} ${perfil.apellidos}`.trim(),
  });
  if (error) return { error: error.message };
  revalidatePath("/investigacion", "layout");
  return { ok: true, mensaje: `${data} expediente(s) registrados en ${momento.data}` };
}

// Ítems vacíos → null ("Sin dato"), distinto de 0 (Anexo 4, consideración 3)
const valor = z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().min(0).nullable());

const fichaSchema = z.object({
  expediente_id: z.uuid(),
  momento: momentoSchema,
  fecha: z.iso.date("Fecha no válida"),
  evaluador: z.string().trim().max(120).optional(),
  observaciones: z.string().trim().max(2000).optional(),
  ...Object.fromEntries(ITEMS_FICHA.map((i) => [i.clave, valor])),
});

export async function guardarFicha(_: Resultado, formData: FormData): Promise<Resultado> {
  await requireRol("secretaria", "director");
  const p = fichaSchema.safeParse(Object.fromEntries(formData));
  if (!p.success) return { error: `${p.error.issues[0].path.join(".")}: ${p.error.issues[0].message}` };

  for (const it of ITEMS_FICHA) {
    const v = (p.data as Record<string, unknown>)[it.clave] as number | null;
    if (v === null) continue;
    if (it.tipo === "binario" && v !== 0 && v !== 1) return { error: `Ítem ${it.n}: debe ser Sí o No` };
    if (it.tipo === "porcentaje" && v > 100) return { error: `Ítem ${it.n}: el porcentaje no puede superar 100` };
    if (it.tipo === "conteo" && !Number.isInteger(v)) return { error: `Ítem ${it.n}: debe ser un número entero` };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("mediciones").upsert(
    {
      ...p.data,
      evaluador: p.data.evaluador || null,
      observaciones: p.data.observaciones || null,
      origen: "manual",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "expediente_id,momento" },
  );
  if (error) return { error: error.message };

  revalidatePath("/investigacion", "layout");
  redirect(`/investigacion?guardado=${p.data.momento}`);
}

export async function eliminarMedicion(formData: FormData) {
  await requireRol("secretaria", "director");
  const supabase = await createClient();
  await supabase.from("mediciones").delete().eq("id", String(formData.get("id")));
  revalidatePath("/investigacion", "layout");
}

const baremoSchema = z
  .object({
    dimension: z.enum(["requisitos", "documental", "seguimiento", "culminacion", "general"]),
    etiqueta_bajo: z.string().trim().min(1).max(30),
    etiqueta_medio: z.string().trim().min(1).max(30),
    etiqueta_alto: z.string().trim().min(1).max(30),
    corte_medio: z.coerce.number().min(0).max(100),
    corte_alto: z.coerce.number().min(0).max(100),
  })
  .refine((b) => b.corte_medio < b.corte_alto, { message: "El corte medio debe ser menor que el alto" });

export async function guardarBaremo(_: Resultado, formData: FormData): Promise<Resultado> {
  await requireRol("director");
  const p = baremoSchema.safeParse(Object.fromEntries(formData));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { dimension, ...resto } = p.data;
  const { error } = await supabase.from("baremos").update(resto).eq("dimension", dimension);
  if (error) return { error: error.message };
  revalidatePath("/investigacion", "layout");
  return { ok: true };
}
