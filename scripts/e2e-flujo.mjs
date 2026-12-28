// Prueba de extremo a extremo del flujo de titulación contra Supabase local.
// Uso: node --env-file=.env.local scripts/e2e-flujo.mjs
import { createClient } from "@supabase/supabase-js";
import { limpiarE2E } from "./limpiar-e2e.mjs";

// Al terminar (bien o mal) se borra todo lo que creó la prueba, para que no altere
// los indicadores ni el censo de 25 registros.
try {
  const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const nuevo = () => createClient(URL, KEY, { auth: { persistSession: false } });
  const ok = (cond, msg) => { if (!cond) throw new Error("FALLÓ: " + msg); console.log("✓", msg); };
  const must = ({ data, error }, msg) => { if (error) throw new Error(`${msg}: ${error.message}`); return data; };

  const est = nuevo(), sec = nuevo(), dir = nuevo();
  const email = `e2e${Date.now()}@demo.pe`;

  // 1. Registro + perfil creado por trigger
  const { data: esc } = await est.from("escuelas").select("id").eq("siglas", "EES-A").single();
  must(await est.auth.signUp({ email, password: "Prueba2025!", options: { data: { nombres: "Prueba", apellidos: "E2E", dni: "12345678", escuela_id: esc.id } } }), "signUp");
  const yo = must(await est.from("profiles").select("*").single(), "perfil");
  ok(yo.rol === "estudiante" && yo.escuela_id === esc.id, "registro crea perfil estudiante con su escuela");

  // 2. Iniciar expediente → requisitos y etapas automáticos
  must(await est.from("expedientes").insert({ estudiante_id: yo.id, escuela_id: esc.id, modalidad: "Tesis" }), "insert expediente");
  const exp = must(await est.from("expedientes").select("*").single(), "expediente");
  const reqs = must(await est.from("expediente_requisitos").select("*, requisito:requisitos(nombre)"), "reqs");
  const etapas = must(await est.from("expediente_etapas").select("estado"), "etapas");
  ok(reqs.length === 8 && etapas.length === 6 && etapas.filter((e) => e.estado === "en_curso").length === 1, `expediente ${exp.codigo} con 8 requisitos y 6 etapas`);

  // 3. Subir los 8 documentos a Storage + registrar
  for (const r of reqs) {
    const path = `${exp.id}/${r.requisito_id}/${Date.now()}-doc.pdf`;
    must(await est.storage.from("expedientes").upload(path, new Blob(["%PDF-1.4 prueba"], { type: "application/pdf" }), { contentType: "application/pdf" }), "upload");
    must(await est.from("documentos").insert({ expediente_id: exp.id, requisito_id: r.requisito_id, nombre: "doc.pdf", storage_path: path }), "insert doc");
  }
  const presentados = must(await est.from("expediente_requisitos").select("estado").eq("estado", "presentado"), "presentados");
  ok(presentados.length === 8, "subir documento marca el requisito como presentado");

  // Un estudiante no puede subir a la carpeta de otro expediente
  must(await sec.auth.signInWithPassword({ email: "secretaria.a@demo.pe", password: "Demo2025!" }), "login sec");
  const otro = must(await sec.from("expedientes").select("id").neq("id", exp.id).limit(1).single(), "otro exp");
  const { error: errAjeno } = await est.storage.from("expedientes").upload(`${otro.id}/x/hack.pdf`, new Blob(["x"]), { contentType: "application/pdf" });
  ok(!!errAjeno, "storage bloquea subir a un expediente ajeno");

  // 4. Secretaría: avanzar solicitud → requisitos; intentar avanzar con requisitos sin aprobar debe fallar
  must(await sec.rpc("avanzar_etapa", { p_expediente: exp.id }), "avanzar 1");
  const { error: errAv } = await sec.rpc("avanzar_etapa", { p_expediente: exp.id });
  ok(errAv?.message.includes("requisito"), "no se avanza con requisitos pendientes: " + errAv?.message);

  // 5. Observar un documento → notificación al estudiante → responde → corrige → validar
  const docs = must(await sec.from("documentos").select("*").eq("expediente_id", exp.id).order("subido_at"), "docs");
  must(await sec.rpc("revisar_documento", { p_documento: docs[0].id, p_estado: "observado", p_comentario: "Falta firma" }), "observar");
  const expObs = must(await sec.from("expedientes").select("estado").eq("id", exp.id).single(), "estado");
  ok(expObs.estado === "observado", "expediente pasa a observado");
  const notifs = must(await est.from("notificaciones").select("titulo"), "notifs");
  ok(notifs.some((n) => n.titulo === "Nueva observación"), "estudiante recibe notificación de observación");
  const obs = must(await est.from("observaciones").select("*").is("resuelta_at", null).single(), "obs");
  must(await est.rpc("responder_observacion", { p_observacion: obs.id, p_respuesta: "Adjunto versión firmada" }), "responder");
  const path2 = `${exp.id}/${docs[0].requisito_id}/${Date.now()}-v2.pdf`;
  must(await est.storage.from("expedientes").upload(path2, new Blob(["%PDF v2"], { type: "application/pdf" }), { contentType: "application/pdf" }), "upload v2");
  must(await est.from("documentos").insert({ expediente_id: exp.id, requisito_id: docs[0].requisito_id, nombre: "doc-v2.pdf", storage_path: path2 }), "doc v2");
  const v2 = must(await sec.from("documentos").select("*").eq("storage_path", path2).single(), "v2");
  ok(v2.version === 2, "nueva versión numerada automáticamente (v2)");
  for (const d of [v2, ...docs.slice(1)]) must(await sec.rpc("revisar_documento", { p_documento: d.id, p_estado: "validado" }), "validar");
  const est2 = must(await sec.from("expedientes").select("estado").eq("id", exp.id).single(), "estado2");
  ok(est2.estado === "en_tramite", "al validar se levanta la observación y vuelve a en_trámite");

  // 6. Avanzar etapas hasta emisión
  for (let i = 0; i < 4; i++) must(await sec.rpc("avanzar_etapa", { p_expediente: exp.id }), `avanzar ${i + 2}`);
  const culm = must(await sec.from("expedientes").select("estado").eq("id", exp.id).single(), "culm");
  ok(culm.estado === "culminado", "tras la aprobación institucional el expediente queda culminado");

  // 7. Director emite título
  must(await dir.auth.signInWithPassword({ email: "director@demo.pe", password: "Demo2025!" }), "login dir");
  must(await dir.rpc("emitir_titulo", { p_expediente: exp.id, p_numero_registro: `E2E-${Date.now()}` }), "emitir");
  const ind = must(await dir.from("v_indicadores_expediente").select("*").eq("expediente_id", exp.id).single(), "ind");
  console.log("  indicadores:", Object.fromEntries(Object.entries(ind).filter(([k]) => /^i\d+$/.test(k))));
  ok(ind.i1 === 1 && ind.i2 === 0 && ind.i3 === 0 && ind.i4 == 100, "dimensión requisitos: completa");
  ok(ind.i5 === 9 && ind.i6 === 8 && ind.i7 === 1, "dimensión documental: 9 registrados, 8 validados, 1 observado");
  ok(ind.i9 === 1 && ind.i10 > 0 && ind.i12 === 0, "dimensión seguimiento: actualizado, con notificaciones, sin pendientes");
  ok(ind.i13 === 1 && ind.i14 === 1 && ind.i15 == 100, "dimensión culminación: culminado y titulado");

  const signed = must(await est.storage.from("expedientes").createSignedUrl(path2, 60), "signed");
  ok(signed.signedUrl.startsWith("http"), "el estudiante descarga su documento con URL firmada");
  console.log("\nFlujo E2E completo ✔");
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  const n = await limpiarE2E().catch((e) => (console.error("Limpieza fallida:", e.message), 0));
  console.log(`🧹 ${n} usuario(s) de prueba eliminados`);
}
