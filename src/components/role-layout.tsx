import { Suspense } from "react";
import { connection } from "next/server";
import { AppShell } from "@/components/app-shell";
import { requireRol } from "@/lib/auth";
import { Esqueleto, EsqueletoShell } from "@/components/esqueleto";
import type { Rol } from "@/types/dominio";

/**
 * Con Cache Components la sesión se lee en tiempo de request, así que la
 * verificación de rol y todo el contenido privado van detrás de <Suspense>.
 */
export function RoleLayout({ roles, esqueleto, children }: { roles: Rol[]; esqueleto: React.ReactNode; children: React.ReactNode }) {
  const estudiante = roles.includes("estudiante");
  // Mientras se verifica la sesión: el marco de la app con el esqueleto de la pantalla
  // de entrada de la sección (a donde llevan el menú y el inicio de sesión).
  const marco = (
    <EsqueletoShell items={estudiante ? 5 : 6} buscador={!estudiante}>
      {esqueleto}
    </EsqueletoShell>
  );
  return (
    <Suspense fallback={marco}>
      <Gate roles={roles}>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ roles, children }: { roles: Rol[]; children: React.ReactNode }) {
  await connection(); // todo lo privado se renderiza en tiempo de request
  const perfil = await requireRol(...roles);
  return (
    <AppShell perfil={perfil}>
      <Suspense fallback={<Esqueleto />}>{children}</Suspense>
    </AppShell>
  );
}

export function Cargando({ pantallaCompleta }: { pantallaCompleta?: boolean }) {
  return (
    <div
      role="status"
      className={pantallaCompleta ? "flex min-h-svh items-center justify-center" : "flex min-h-40 items-center justify-center"}
    >
      <span className="size-5 animate-spin rounded-full border-2 border-muted border-t-foreground" />
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
