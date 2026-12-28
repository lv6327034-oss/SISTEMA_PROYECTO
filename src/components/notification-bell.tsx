"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { buttonVariants } from "@/components/ui/button";
import type { Notificacion } from "@/types/dominio";

/** Campana con indicador de no leídas y avisos en tiempo real (Supabase Realtime). */
export function NotificationBell({ userId, inicial, href }: { userId: string; inicial: number; href: string }) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const canal = supabase
      .channel(`notificaciones:${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notificaciones", filter: `usuario_id=eq.${userId}` },
        (payload) => {
          const n = payload.new as Notificacion;
          toast(n.titulo, { description: n.mensaje });
          router.refresh();
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(canal);
    };
  }, [userId, router]);

  return (
    <Link
      href={href}
      className={buttonVariants({ variant: "ghost", size: "icon-sm", className: "relative" })}
      aria-label={inicial ? `Notificaciones, ${inicial} sin leer` : "Notificaciones"}
    >
      <Bell />
      {inicial > 0 && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive" />}
    </Link>
  );
}
