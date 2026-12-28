import { notFound } from "next/navigation";
import { requireRol } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getBaremos } from "@/lib/data/investigacion";
import { PageHeader } from "@/components/page-header";
import { LinkTabs } from "@/components/link-tabs";
import { FichaForm } from "./ficha-form";
import type { Indicadores, Medicion, Momento } from "@/types/dominio";

export const metadata = { title: "Ficha de análisis documental" };

export default async function FichaPage({ params, searchParams }: PageProps<"/investigacion/ficha/[expedienteId]">) {
  const perfil = await requireRol("secretaria", "director");
  const { expedienteId } = await params;
  const sp = await searchParams;
  const momento: Momento = sp.momento === "postest" ? "postest" : "pretest";

  const supabase = await createClient();
  const [{ data: exp }, { data: medicion }, { data: sistema }, { data: conFicha }, { data: todos }, baremos] = await Promise.all([
    supabase.from("expedientes").select("id, codigo, estudiante:profiles!expedientes_estudiante_id_fkey(nombres, apellidos), escuela:escuelas(siglas, nombre)").eq("id", expedienteId).maybeSingle(),
    supabase.from("mediciones").select("*").eq("expediente_id", expedienteId).eq("momento", momento).maybeSingle(),
    supabase.from("v_indicadores_expediente").select("*").eq("expediente_id", expedienteId).maybeSingle(),
    supabase.from("mediciones").select("expediente_id").eq("momento", momento),
    supabase.from("expedientes").select("id").order("codigo"),
    getBaremos(),
  ]);
  if (!exp) notFound();
  const est = exp.estudiante as unknown as { nombres: string; apellidos: string } | null;
  const esc = exp.escuela as unknown as { siglas: string | null; nombre: string } | null;
  const hecho = new Set((conFicha ?? []).map((m) => m.expediente_id));
  const siguiente = (todos ?? []).find((e) => e.id !== exp.id && !hecho.has(e.id));
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });

  return (
    <>
      <PageHeader
        titulo="Ficha de análisis documental"
        descripcion={<><span className="font-mono text-foreground">{exp.codigo}</span> · {est?.nombres} {est?.apellidos} · {esc?.siglas ?? esc?.nombre} · variable: proceso de titulación</>}
      >
        <LinkTabs
          label="Momento"
          tabs={[
            { href: "?momento=pretest", label: "Pretest", activo: momento === "pretest" },
            { href: "?momento=postest", label: "Postest", activo: momento === "postest" },
          ]}
        />
      </PageHeader>

      <FichaForm
        key={momento}
        expedienteId={exp.id}
        momento={momento}
        medicion={(medicion as Medicion | null) ?? null}
        sistema={(sistema as Indicadores | null) ?? null}
        hoy={hoy}
        evaluadorPorDefecto={`${perfil.nombres} ${perfil.apellidos}`.trim()}
        baremo={baremos.general}
        siguienteHref={siguiente ? `/investigacion/ficha/${siguiente.id}?momento=${momento}` : undefined}
      />
    </>
  );
}
