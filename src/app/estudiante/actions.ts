"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRol } from "@/lib/auth";

export type Resultado = { ok?: boolean; error?: string } | undefined;

const iniciarSchema = z.object({
  modalidad: z.enum(["Tesis", "Trabajo de suficiencia profesional", "Examen de suficiencia profesional"]),
  titulo_trabajo: z.string().trim().max(300).optional(),
});

export async function iniciarExpediente(_: Resultado, formData: FormData): Promise<Resultado> {
  const perfil = await requireRol("estudiante");
  if (!perfil.escuela_id) return { error: "Tu cuenta no tiene una escuela asignada. Contacta a Secretaría." };

  const parsed = iniciarSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from("expedientes").insert({
    estudiante_id: perfil.id,
    escuela_id: perfil.escuela_id,
    modalidad: parsed.data.modalidad,
    titulo_trabajo: parsed.data.titulo_trabajo || null,
  });
  if (error) return { error: error.code === "23505" ? "Ya tienes un expediente registrado." : error.message };

  revalidatePath("/estudiante", "layout");
  return { ok: true };
}

const documentoSchema = z.object({
  expediente_id: z.uuid(),
  requisito_id: z.uuid(),
  nombre: z.string().trim().min(1).max(200),
  storage_path: z.string().min(1),
});

/** Registra en la BD un archivo ya subido a Storage desde el navegador. */
export async function registrarDocumento(input: z.infer<typeof documentoSchema>): Promise<Resultado> {
  await requireRol("estudiante");
  const parsed = documentoSchema.safeParse(input);
  if (!parsed.success) return { error: "Datos de documento no válidos" };

  const d = parsed.data;
  if (!d.storage_path.startsWith(`${d.expediente_id}/${d.requisito_id}/`)) {
    return { error: "Ruta de archivo no válida" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("documentos").insert(d);
  if (error) return { error: error.message };

  revalidatePath("/estudiante", "layout");
  return { ok: true };
}

export async function responderObservacion(_: Resultado, formData: FormData): Promise<Resultado> {
  await requireRol("estudiante");
  const id = String(formData.get("observacion_id") ?? "");
  const respuesta = String(formData.get("respuesta") ?? "").trim();
  if (!respuesta) return { error: "Escribe una respuesta" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("responder_observacion", { p_observacion: id, p_respuesta: respuesta });
  if (error) return { error: error.message };

  revalidatePath("/estudiante", "layout");
  return { ok: true };
}
