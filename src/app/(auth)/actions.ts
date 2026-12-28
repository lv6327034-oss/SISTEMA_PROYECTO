"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { INICIO_POR_ROL } from "@/lib/auth";
import type { Rol } from "@/types/dominio";

export type EstadoForm = { error?: string } | undefined;

const loginSchema = z.object({
  email: z.email("Correo no válido"),
  password: z.string().min(1, "Ingrese su contraseña"),
  next: z.string().optional(),
});

export async function login(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) return { error: "Correo o contraseña incorrectos" };

  const { data: perfil } = await supabase
    .from("profiles")
    .select("rol")
    .eq("id", data.user.id)
    .single();

  const next = parsed.data.next;
  redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : INICIO_POR_ROL[(perfil?.rol ?? "estudiante") as Rol]);
}

const registroSchema = z
  .object({
    nombres: z.string().trim().min(2, "Ingrese sus nombres"),
    apellidos: z.string().trim().min(2, "Ingrese sus apellidos"),
    dni: z.string().regex(/^\d{8}$/, "El DNI debe tener 8 dígitos"),
    programa: z.string().trim().min(2, "Ingrese su programa de estudios"),
    escuela_id: z.uuid("Seleccione su escuela"),
    email: z.email("Correo no válido"),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirmar: z.string(),
  })
  .refine((d) => d.password === d.confirmar, { message: "Las contraseñas no coinciden" });

export async function registro(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const parsed = registroSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { email, password, nombres, apellidos, dni, programa, escuela_id } = parsed.data;
  const meta = { nombres, apellidos, dni, programa, escuela_id };
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email, password, options: { data: meta } });
  if (error) return { error: error.message };

  redirect("/estudiante");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
