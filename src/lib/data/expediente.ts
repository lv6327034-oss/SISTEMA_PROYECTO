import { createClient } from "@/lib/supabase/server";
import type {
  Documento, Evento, Expediente, ExpedienteEtapa, ExpedienteRequisito, Observacion, Perfil, Titulo,
} from "@/types/dominio";

export type ExpedienteCompleto = Expediente & {
  estudiante: Pick<Perfil, "id" | "nombres" | "apellidos" | "dni" | "programa" | "email"> | null;
  escuela: { nombre: string; siglas: string | null } | null;
  requisitos: ExpedienteRequisito[];
  documentos: Documento[];
  observaciones: Observacion[];
  etapas: ExpedienteEtapa[];
  eventos: Evento[];
  titulo: Titulo | null;
};

/** Carga todo el expediente; RLS garantiza que solo se lea lo permitido. */
export async function getExpedienteCompleto(id: string): Promise<ExpedienteCompleto | null> {
  const supabase = await createClient();
  const { data: exp } = await supabase
    .from("expedientes")
    .select("*, estudiante:profiles!expedientes_estudiante_id_fkey(id, nombres, apellidos, dni, programa, email), escuela:escuelas(nombre, siglas)")
    .eq("id", id)
    .maybeSingle();
  if (!exp) return null;

  const [req, docs, obs, etapas, eventos, titulo] = await Promise.all([
    supabase.from("expediente_requisitos").select("*, requisito:requisitos(*)").eq("expediente_id", id),
    supabase.from("documentos").select("*").eq("expediente_id", id).order("subido_at", { ascending: false }),
    supabase.from("observaciones").select("*").eq("expediente_id", id).order("creada_at", { ascending: false }),
    supabase.from("expediente_etapas").select("*, etapa:etapas(*)").eq("expediente_id", id),
    supabase.from("eventos").select("*").eq("expediente_id", id).order("created_at", { ascending: false }).limit(100),
    supabase.from("titulos").select("*").eq("expediente_id", id).maybeSingle(),
  ]);

  const requisitos = ((req.data ?? []) as ExpedienteRequisito[]).sort((a, b) => a.requisito.orden - b.requisito.orden);
  const etapasOrd = ((etapas.data ?? []) as ExpedienteEtapa[]).sort((a, b) => a.etapa.orden - b.etapa.orden);

  return {
    ...(exp as Expediente),
    estudiante: exp.estudiante,
    escuela: exp.escuela,
    requisitos,
    documentos: (docs.data ?? []) as Documento[],
    observaciones: (obs.data ?? []) as Observacion[],
    etapas: etapasOrd,
    eventos: (eventos.data ?? []) as Evento[],
    titulo: (titulo.data as Titulo | null) ?? null,
  };
}

/** Expediente del estudiante autenticado (o null si aún no inicia el trámite). */
export async function getMiExpediente(estudianteId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("expedientes").select("id").eq("estudiante_id", estudianteId).maybeSingle();
  return data ? getExpedienteCompleto(data.id) : null;
}

/** Última versión de documento por requisito. */
export function ultimaVersionPorRequisito(docs: Documento[]) {
  const mapa = new Map<string, Documento>();
  for (const d of docs) {
    const k = d.requisito_id ?? `sin-req-${d.id}`;
    const prev = mapa.get(k);
    if (!prev || d.version > prev.version) mapa.set(k, d);
  }
  return mapa;
}

/** URLs firmadas (1 h) para descargar documentos del bucket privado. */
export async function urlsFirmadas(paths: string[]) {
  if (!paths.length) return new Map<string, string>();
  const supabase = await createClient();
  const { data } = await supabase.storage.from("expedientes").createSignedUrls(paths, 3600);
  return new Map<string, string>((data ?? []).flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl] as [string, string]] : [])));
}

export function resumen(exp: ExpedienteCompleto) {
  const completadas = exp.etapas.filter((e) => e.estado === "completada").length;
  return {
    porcentajeEtapas: exp.etapas.length ? Math.round((completadas / exp.etapas.length) * 100) : 0,
    etapaActual: exp.etapas.find((e) => e.estado === "en_curso") ?? null,
    requisitosAprobados: exp.requisitos.filter((r) => r.estado === "aprobado").length,
    requisitosPendientes: exp.requisitos.filter((r) => r.estado !== "aprobado").length,
    observacionesAbiertas: exp.observaciones.filter((o) => !o.resuelta_at).length,
  };
}
