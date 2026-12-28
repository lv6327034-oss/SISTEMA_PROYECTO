"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPerfil } from "@/lib/auth";

export async function marcarTodasLeidas() {
  const perfil = await getPerfil();
  if (!perfil) return;
  const supabase = await createClient();
  await supabase.from("notificaciones").update({ leida: true }).eq("usuario_id", perfil.id).eq("leida", false);
  revalidatePath("/", "layout");
}
