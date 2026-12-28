import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Perfil, Rol } from "@/types/dominio";

export const INICIO_POR_ROL: Record<Rol, string> = {
  estudiante: "/estudiante",
  secretaria: "/secretaria/expedientes",
  director: "/director",
};

/** Perfil del usuario autenticado (memoizado por request). */
export const getPerfil = cache(async (): Promise<Perfil | null> => {
  await connection(); // la sesión siempre se resuelve en tiempo de request
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: perfil } = await supabase
    .from("profiles")
    .select("*, escuela:escuelas(id, nombre, siglas)")
    .eq("id", userId)
    .single();

  return (perfil as Perfil | null) ?? null;
});

/** Exige sesión y uno de los roles indicados; si no, redirige. */
export async function requireRol(...roles: Rol[]): Promise<Perfil> {
  const perfil = await getPerfil();
  if (!perfil) redirect("/login");
  if (!roles.includes(perfil.rol)) redirect(INICIO_POR_ROL[perfil.rol]);
  return perfil;
}
