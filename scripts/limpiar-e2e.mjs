// Borra los usuarios y expedientes de prueba (correos e2e…@demo.pe) y sus archivos en Storage.
// Usa la clave de servicio del Supabase local (`supabase status`); nunca apunta a producción.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

export async function limpiarE2E() {
  const env = Object.fromEntries(
    execFileSync("supabase", ["status", "-o", "env"], { encoding: "utf8" })
      .split("\n")
      .map((l) => l.match(/^([A-Z_]+)="?(.*?)"?$/))
      .filter(Boolean)
      .map((m) => [m[1], m[2]]),
  );
  const url = env.API_URL;
  const key = env.SECRET_KEY ?? env.SERVICE_ROLE_KEY;
  if (!url?.startsWith("http://127.0.0.1") || !key) throw new Error("Solo se limpia el Supabase local");

  const admin = createClient(url, key, { auth: { persistSession: false } });
  const { data: perfiles } = await admin.from("profiles").select("id").like("email", "e2e%@demo.pe");
  const ids = (perfiles ?? []).map((p) => p.id);
  if (!ids.length) return 0;

  const { data: exps } = await admin.from("expedientes").select("id").in("estudiante_id", ids);
  for (const e of exps ?? []) {
    const { data: carpetas } = await admin.storage.from("expedientes").list(e.id);
    for (const c of carpetas ?? []) {
      const { data: archivos } = await admin.storage.from("expedientes").list(`${e.id}/${c.name}`);
      const rutas = (archivos ?? []).map((a) => `${e.id}/${c.name}/${a.name}`);
      if (rutas.length) await admin.storage.from("expedientes").remove(rutas);
    }
  }
  let borrados = 0;
  for (const id of ids) {
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) throw new Error(`No se pudo borrar el usuario de prueba ${id}: ${error.message}`);
    borrados++;
  }
  return borrados;
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const n = await limpiarE2E();
  console.log(`🧹 ${n} usuario(s) de prueba eliminados`);
}
