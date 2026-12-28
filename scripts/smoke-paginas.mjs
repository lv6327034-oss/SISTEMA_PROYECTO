// Renderiza cada página con la sesión de cada rol y verifica estado HTTP y textos clave.
// Uso: node --env-file=.env.local scripts/smoke-paginas.mjs [baseUrl]
import { createClient } from "@supabase/supabase-js";

const BASE = process.argv[2] ?? "http://localhost:3000";
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ref = new globalThis.URL(URL).hostname.split(".")[0];

async function cookie(email) {
  const sb = createClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { data, error } = await sb.auth.signInWithPassword({ email, password: "Demo2025!" });
  if (error) throw error;
  const valor = "base64-" + Buffer.from(JSON.stringify(data.session)).toString("base64url");
  // @supabase/ssr parte la cookie en trozos de ~3180 caracteres
  const trozos = valor.match(/.{1,3180}/g);
  const nombre = `sb-${ref}-auth-token`;
  return trozos.length === 1 ? `${nombre}=${valor}` : trozos.map((t, i) => `${nombre}.${i}=${t}`).join("; ");
}

async function get(path, c) {
  const r = await fetch(BASE + path, { headers: c ? { cookie: c } : {}, redirect: "manual" });
  return { status: r.status, location: r.headers.get("location"), html: r.status === 200 ? await r.text() : "" };
}

let fallos = 0;
function check(nombre, cond, extra = "") {
  console.log(`${cond ? "✓" : "✗"} ${nombre}${extra ? "  " + extra : ""}`);
  if (!cond) fallos++;
}

const anon = await get("/estudiante");
check("anónimo → /login", anon.status === 307 && anon.location?.includes("/login"));
check("/login renderiza", (await get("/login")).html.includes("Bienvenido de nuevo"));

const casos = {
  "estudiante01@demo.pe": [
    ["/estudiante", "Actividad reciente"],
    ["/estudiante/requisitos", "requisitos aprobados"],
    ["/estudiante/documentos", "Subir documento"],
    ["/estudiante/seguimiento", "Cada acción sobre tu expediente"],
    ["/estudiante/notificaciones", "Notificaciones"],
  ],
  "secretaria.a@demo.pe": [
    ["/secretaria/expedientes", "Por revisar"],
    ["/secretaria/requisitos", "Catálogo de requisitos"],
    ["/investigacion", "Pretest manual"],
    ["/investigacion/resultados", "Baremos"],
  ],
  "director@demo.pe": [
    ["/director", "Expedientes por etapa"],
    ["/director/titulos", "Listos para emitir"],
    ["/secretaria/expedientes", "todas las escuelas"],
  ],
};

for (const [email, rutas] of Object.entries(casos)) {
  const c = await cookie(email);
  for (const [ruta, texto] of rutas) {
    const r = await get(ruta, c);
    check(`${email} ${ruta}`, r.status === 200 && r.html.includes(texto), r.status !== 200 ? `HTTP ${r.status} → ${r.location}` : "");
  }
}

// Estudiante no entra a rutas de personal
const ce = await cookie("estudiante01@demo.pe");
const r = await get("/secretaria/expedientes", ce);
check("estudiante bloqueado en /secretaria", r.status === 200 && !r.html.includes("Por revisar"));

// Detalle de expediente, ficha y exportación
const cs = await cookie("secretaria.a@demo.pe");
const lista = (await get("/secretaria/expedientes", cs)).html;
const id = lista.match(/\/secretaria\/expedientes\/([0-9a-f-]{36})/)?.[1];
check("detalle expediente", (await get(`/secretaria/expedientes/${id}`, cs)).html.includes("Resumen"));
check("ficha pretest", (await get(`/investigacion/ficha/${id}?momento=pretest`, cs)).html.includes("Vista previa"));
const x = await fetch(BASE + "/investigacion/exportar", { headers: { cookie: cs } });
check("exportar Excel", x.status === 200 && x.headers.get("content-type")?.includes("spreadsheetml"));

console.log(fallos ? `\n${fallos} fallo(s)` : "\nTodas las páginas OK");
process.exit(fallos ? 1 : 0);
