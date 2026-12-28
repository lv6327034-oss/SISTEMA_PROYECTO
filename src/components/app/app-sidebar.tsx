"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import {
  Award, Bell, ChartColumn, EllipsisVertical, FileText, FlaskConical, Folder,
  History, LayoutDashboard, ListChecks, LogOut, Settings2, type LucideIcon,
} from "lucide-react";
import { logout } from "@/app/(auth)/actions";
import { Marca } from "@/components/marca";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NAV, type IconoNav } from "@/lib/navegacion";
import type { Rol } from "@/types/dominio";

const ICONOS: Record<IconoNav, LucideIcon> = {
  dashboard: LayoutDashboard,
  requisitos: ListChecks,
  documentos: FileText,
  seguimiento: History,
  notificaciones: Bell,
  expedientes: Folder,
  catalogo: Settings2,
  titulos: Award,
  investigacion: FlaskConical,
  panel: ChartColumn,
};

export type Contadores = { notificaciones: number; porRevisar: number; porEmitir: number };

export function AppSidebar({
  rol,
  usuario,
  subtitulo,
  contadores,
}: {
  rol: Rol;
  usuario: { nombre: string; email: string; iniciales: string };
  subtitulo: string;
  contadores: Contadores;
}) {
  const path = usePathname();
  const [, start] = useTransition();

  return (
    <Sidebar variant="inset" collapsible="offcanvas">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <Marca />
              <span className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold text-white font-display">Titulación Virtual</span>
                <span className="truncate text-xs text-sidebar-foreground/70">{subtitulo}</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {NAV[rol].map((grupo) => (
          <SidebarGroup key={grupo.label}>
            <SidebarGroupLabel>{grupo.label}</SidebarGroupLabel>
            <SidebarMenu>
              {grupo.items.map((it) => {
                const Icono = ICONOS[it.icono];
                const activo = it.exacto ? path === it.href : path === it.href || path.startsWith(it.href + "/");
                const n = it.contador ? contadores[it.contador] : 0;
                return (
                  <SidebarMenuItem key={it.href + it.label}>
                    <SidebarMenuButton isActive={activo} tooltip={it.label} render={<Link href={it.href} />}>
                      <Icono />
                      <span>{it.label}</span>
                    </SidebarMenuButton>
                    {n > 0 && <SidebarMenuBadge>{n}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="data-popup-open:bg-sidebar-accent" />}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-accent text-xs font-semibold text-white">
                  {usuario.iniciales}
                </span>
                <span className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{usuario.nombre}</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">{usuario.email}</span>
                </span>
                <EllipsisVertical className="ml-auto size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="end" sideOffset={4} className="min-w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="grid text-sm leading-tight">
                      <span className="truncate font-medium text-foreground">{usuario.nombre}</span>
                      <span className="truncate text-xs text-muted-foreground">{usuario.email}</span>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => start(() => logout())}>
                  <LogOut />
                  Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

