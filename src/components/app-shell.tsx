import { createClient } from "@/lib/supabase/server";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar, type Contadores } from "@/components/app/app-sidebar";
import { SiteHeader } from "@/components/app/site-header";
import { NOTIF_HREF } from "@/lib/navegacion";
import type { Perfil } from "@/types/dominio";

async function contar(perfil: Perfil): Promise<Contadores> {
  const supabase = await createClient();
  const notif = supabase
    .from("notificaciones")
    .select("id", { count: "exact", head: true })
    .eq("usuario_id", perfil.id)
    .eq("leida", false);

  if (perfil.rol === "estudiante") {
    const { count } = await notif;
    return { notificaciones: count ?? 0, porRevisar: 0, porEmitir: 0 };
  }

  const [{ count }, { data: docs }, { count: porEmitir }] = await Promise.all([
    notif,
    supabase.from("documentos").select("expediente_id").in("estado", ["registrado", "en_revision"]),
    supabase.from("expedientes").select("id", { count: "exact", head: true }).eq("estado", "culminado"),
  ]);
  return {
    notificaciones: count ?? 0,
    porRevisar: new Set((docs ?? []).map((d) => d.expediente_id)).size,
    porEmitir: perfil.rol === "director" ? (porEmitir ?? 0) : 0,
  };
}

const iniciales = (p: Perfil) =>
  `${p.nombres.charAt(0)}${p.apellidos.charAt(0)}`.toUpperCase() || (p.email ?? "?").charAt(0).toUpperCase();

/** SidebarProvider + Sidebar (inset) + SidebarInset, como el bloque dashboard-01 de shadcn. */
export async function AppShell({ perfil, children }: { perfil: Perfil; children: React.ReactNode }) {
  const contadores = await contar(perfil);
  const escuela = perfil.escuela?.siglas ?? perfil.escuela?.nombre;
  const subtitulo =
    perfil.rol === "director" ? "Dirección · todas las escuelas"
    : perfil.rol === "secretaria" ? `${escuela ?? ""} · Secretaría`
    : escuela ?? "Estudiante";

  return (
    <SidebarProvider>
      <AppSidebar
        rol={perfil.rol}
        subtitulo={subtitulo}
        contadores={contadores}
        usuario={{
          nombre: `${perfil.nombres} ${perfil.apellidos}`.trim() || (perfil.email ?? ""),
          email: perfil.email ?? "",
          iniciales: iniciales(perfil),
        }}
      />
      <SidebarInset>
        <SiteHeader
          userId={perfil.id}
          noLeidas={contadores.notificaciones}
          notificacionesHref={NOTIF_HREF[perfil.rol]}
          buscador={perfil.rol !== "estudiante"}
        />
        <div className="flex flex-1 flex-col">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
