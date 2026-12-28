import type { Rol } from "@/types/dominio";

export type IconoNav =
  | "dashboard" | "requisitos" | "documentos" | "seguimiento" | "notificaciones"
  | "expedientes" | "catalogo" | "titulos" | "investigacion" | "panel";

export type ItemNav = { href: string; label: string; icono: IconoNav; exacto?: boolean; contador?: "notificaciones" | "porRevisar" | "porEmitir" };
export type GrupoNav = { label: string; items: ItemNav[] };

const notificaciones = (href: string): ItemNav => ({ href, label: "Notificaciones", icono: "notificaciones", contador: "notificaciones" });

export const NAV: Record<Rol, GrupoNav[]> = {
  estudiante: [
    {
      label: "Mi titulación",
      items: [
        { href: "/estudiante", label: "Mi trámite", icono: "dashboard", exacto: true },
        { href: "/estudiante/requisitos", label: "Requisitos", icono: "requisitos" },
        { href: "/estudiante/documentos", label: "Documentos", icono: "documentos" },
        { href: "/estudiante/seguimiento", label: "Seguimiento", icono: "seguimiento" },
      ],
    },
    { label: "Cuenta", items: [notificaciones("/estudiante/notificaciones")] },
  ],
  secretaria: [
    {
      label: "Gestión",
      items: [
        { href: "/secretaria/expedientes", label: "Expedientes", icono: "expedientes", contador: "porRevisar" },
        { href: "/secretaria/requisitos", label: "Catálogo de requisitos", icono: "catalogo" },
      ],
    },
    { label: "Análisis", items: [{ href: "/investigacion", label: "Investigación", icono: "investigacion" }] },
    { label: "Cuenta", items: [notificaciones("/secretaria/notificaciones")] },
  ],
  director: [
    { label: "General", items: [{ href: "/director", label: "Panel", icono: "panel", exacto: true }] },
    {
      label: "Gestión",
      items: [
        { href: "/secretaria/expedientes", label: "Expedientes", icono: "expedientes", contador: "porRevisar" },
        { href: "/director/titulos", label: "Títulos", icono: "titulos", contador: "porEmitir" },
        { href: "/secretaria/requisitos", label: "Catálogo de requisitos", icono: "catalogo" },
      ],
    },
    { label: "Análisis", items: [{ href: "/investigacion", label: "Investigación", icono: "investigacion" }] },
    { label: "Cuenta", items: [notificaciones("/secretaria/notificaciones")] },
  ],
};

export const NOTIF_HREF: Record<Rol, string> = {
  estudiante: "/estudiante/notificaciones",
  secretaria: "/secretaria/notificaciones",
  director: "/secretaria/notificaciones",
};

type Miga = { label: string; href?: string };

/** Migas de pan del header según la ruta actual. */
export function migas(path: string): Miga[] {
  const exp = { label: "Expedientes", href: "/secretaria/expedientes" };
  const inv = { label: "Investigación", href: "/investigacion" };
  const tramite = { label: "Mi trámite", href: "/estudiante" };
  const reglas: [RegExp, Miga[]][] = [
    [/^\/estudiante\/requisitos/, [tramite, { label: "Requisitos" }]],
    [/^\/estudiante\/documentos/, [tramite, { label: "Documentos" }]],
    [/^\/estudiante\/seguimiento/, [tramite, { label: "Seguimiento" }]],
    [/^\/(estudiante|secretaria)\/notificaciones/, [{ label: "Cuenta" }, { label: "Notificaciones" }]],
    [/^\/estudiante$/, [{ label: "Mi trámite" }]],
    [/^\/secretaria\/expedientes\/.+/, [exp, { label: "Detalle" }]],
    [/^\/secretaria\/expedientes/, [{ label: "Gestión" }, { label: "Expedientes" }]],
    [/^\/secretaria\/requisitos/, [{ label: "Gestión" }, { label: "Catálogo de requisitos" }]],
    [/^\/director\/titulos/, [{ label: "Gestión" }, { label: "Títulos" }]],
    [/^\/director$/, [{ label: "Panel" }]],
    [/^\/investigacion\/ficha/, [inv, { label: "Ficha" }]],
    [/^\/investigacion\/resultados/, [inv, { label: "Resultados" }]],
    [/^\/investigacion$/, [{ label: "Investigación" }, { label: "Mediciones" }]],
  ];
  return reglas.find(([re]) => re.test(path))?.[1] ?? [];
}
