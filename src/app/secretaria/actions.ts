"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRol } from "@/lib/auth";

export type Resultado = { ok?: boolean; error?: string } | undefined;

function revalidar(expedienteId?: string) {
  if (expedienteId) revalidatePath(`/secretaria/expedientes/${expedienteId}`);
  revalidatePath("/secretaria/expedientes");
}

const revisarDocSchema = z.object({
  expediente_id: z.uuid(),
  documento_id: z.uuid(),
  estado: z.enum(["validado", "observado"]),
  comentario: z.string().trim().max(1000).optional(),
});

export async function revisarDocumento(_: Resultado, formData: FormData): Promise<Resultado> {
  await requireRol("secretaria", "director");
  const p = revisarDocSchema.safeParse(Object.fromEntries(formData));
  if (!p.success) return { error: p.error.issues[0].message };
  if (p.data.estado === "observado" && !p.data.comentario) return { error: "Indica el motivo de la observación" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("revisar_documento", {
    p_documento: p.data.documento_id,
    p_estado: p.data.estado,
    p_comentario: p.data.comentario || null,
  });
  if (error) return { error: error.message };
  revalidar(p.data.expediente_id);
  return { ok: true };
}

const revisarReqSchema = z.object({
  expediente_id: z.uuid(),
  expediente_requisito_id: z.uuid(),
  estado: z.enum(["aprobado", "observado"]),
  comentario: z.string().trim().max(1000).optional(),
});

export async function revisarRequisito(_: Resultado, formData: FormData): Promise<Resultado> {
  await requireRol("secretaria", "director");
  const p = revisarReqSchema.safeParse(Object.fromEntries(formData));
  if (!p.success) return { error: p.error.issues[0].message };
  if (p.data.estado === "observado" && !p.data.comentario) return { error: "Indica el motivo de la observación" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("revisar_requisito", {
    p_expediente_requisito: p.data.expediente_requisito_id,
    p_estado: p.data.estado,
    p_comentario: p.data.comentario || null,
  });
  if (error) return { error: error.message };
  revalidar(p.data.expediente_id);
  return { ok: true };
}

export async function resolverObservacion(formData: FormData) {
  await requireRol("secretaria", "director");
  const supabase = await createClient();
  await supabase.rpc("resolver_observacion", { p_observacion: String(formData.get("observacion_id")) });
  revalidar(String(formData.get("expediente_id")));
}

export async function avanzarEtapa(_: Resultado, formData: FormData): Promise<Resultado> {
  await requireRol("secretaria", "director");
  const id = String(formData.get("expediente_id") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("avanzar_etapa", { p_expediente: id });
  if (error) return { error: error.message };
  revalidar(id);
  return { ok: true };
}

// ---------- Catálogo de requisitos ----------
const requisitoSchema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  nombre: z.string().trim().min(3, "Nombre muy corto").max(200),
  descripcion: z.string().trim().max(500).optional(),
  obligatorio: z.literal("on").optional(),
  orden: z.coerce.number().int().min(0).max(999),
});

export async function guardarRequisito(_: Resultado, formData: FormData): Promise<Resultado> {
  const perfil = await requireRol("secretaria", "director");
  const p = requisitoSchema.safeParse(Object.fromEntries(formData));
  if (!p.success) return { error: p.error.issues[0].message };
  if (!perfil.escuela_id) return { error: "Tu usuario no tiene escuela asignada" };

  const supabase = await createClient();
  const fila = {
    nombre: p.data.nombre,
    descripcion: p.data.descripcion || null,
    obligatorio: p.data.obligatorio === "on",
    orden: p.data.orden,
  };
  const { error } = p.data.id
    ? await supabase.from("requisitos").update(fila).eq("id", p.data.id)
    : await supabase.from("requisitos").insert({ ...fila, escuela_id: perfil.escuela_id });
  if (error) return { error: error.message };
  revalidatePath("/secretaria/requisitos");
  return { ok: true };
}


export async function cambiarObligatorio(id: string, obligatorio: boolean): Promise<Resultado> {
  await requireRol("secretaria", "director");
  const supabase = await createClient();
  const { error } = await supabase.from("requisitos").update({ obligatorio }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/secretaria/requisitos");
  return { ok: true };
}

export async function cambiarActivo(id: string, activo: boolean): Promise<Resultado> {
  await requireRol("secretaria", "director");
  const supabase = await createClient();
  const { error } = await supabase.from("requisitos").update({ activo }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/secretaria/requisitos");
  return { ok: true };
}
