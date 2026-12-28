"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRol } from "@/lib/auth";

export type Resultado = { ok?: boolean; error?: string } | undefined;

const schema = z.object({
  expediente_id: z.uuid(),
  numero_registro: z.string().trim().min(1, "Indica el número de registro").max(50),
  fecha_emision: z.iso.date("Fecha no válida"),
});

export async function emitirTitulo(_: Resultado, formData: FormData): Promise<Resultado> {
  await requireRol("director");
  const p = schema.safeParse(Object.fromEntries(formData));
  if (!p.success) return { error: p.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.rpc("emitir_titulo", {
    p_expediente: p.data.expediente_id,
    p_numero_registro: p.data.numero_registro,
    p_fecha_emision: p.data.fecha_emision,
  });
  if (error) return { error: error.code === "23505" ? "Ese número de registro ya existe" : error.message };

  revalidatePath("/director", "layout");
  revalidatePath(`/secretaria/expedientes/${p.data.expediente_id}`);
  return { ok: true };
}
