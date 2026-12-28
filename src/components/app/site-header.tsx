"use client";

import { Fragment, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { NotificationBell } from "@/components/notification-bell";
import { migas } from "@/lib/navegacion";

/** Header del SidebarInset: trigger, migas, buscador (personal) y notificaciones. */
export function SiteHeader({
  userId,
  noLeidas,
  notificacionesHref,
  buscador,
}: {
  userId: string;
  noLeidas: number;
  notificacionesHref: string;
  buscador: boolean;
}) {
  const path = usePathname();
  const items = migas(path);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!buscador) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [buscador]);

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 bg-sidebar px-4 text-sidebar-foreground md:border-b md:bg-transparent md:text-foreground lg:px-6">
      <SidebarTrigger className="-ml-1 hover:bg-sidebar-accent hover:text-white md:hover:bg-muted md:hover:text-foreground" />
      <Separator orientation="vertical" className="mx-2 bg-sidebar-border data-vertical:h-4 data-vertical:self-center md:bg-border" />
      <Breadcrumb className="min-w-0 max-md:**:text-white">
        <BreadcrumbList>
          {items.map((m, i) => (
            <Fragment key={m.label}>
              {i > 0 && <BreadcrumbSeparator className="hidden md:list-item" />}
              <BreadcrumbItem className={i < items.length - 1 ? "hidden md:inline-flex" : undefined}>
                {i === items.length - 1 ? (
                  <BreadcrumbPage>{m.label}</BreadcrumbPage>
                ) : m.href ? (
                  <BreadcrumbLink render={<Link href={m.href} />}>{m.label}</BreadcrumbLink>
                ) : (
                  <span>{m.label}</span>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-2">
        {buscador && (
          <form action="/secretaria/expedientes" role="search" className="relative hidden sm:block">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={input}
              name="q"
              placeholder="Buscar expediente…"
              aria-label="Buscar expediente por código, nombre o DNI"
              className="h-8 w-60 rounded-md border bg-card pr-12 pl-8 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-1.5 inline-flex h-5 -translate-y-1/2 items-center rounded border bg-muted px-1.5 font-sans text-[10px] font-medium text-muted-foreground">
              ⌘K
            </kbd>
          </form>
        )}
        <NotificationBell userId={userId} inicial={noLeidas} href={notificacionesHref} />
      </div>
    </header>
  );
}
