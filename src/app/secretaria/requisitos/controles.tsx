"use client";

import { useTransition } from "react";
import Link from "next/link";
import { EllipsisVertical } from "lucide-react";
import { toast } from "sonner";
import { cambiarActivo, cambiarObligatorio } from "../actions";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function ObligatorioSwitch({ id, valor, nombre }: { id: string; valor: boolean; nombre: string }) {
  const [pendiente, start] = useTransition();
  return (
    <Switch
      checked={valor}
      disabled={pendiente}
      aria-label={`Obligatorio: ${nombre}`}
      onCheckedChange={(v) =>
        start(async () => {
          const r = await cambiarObligatorio(id, v);
          if (r?.error) toast.error(r.error);
        })
      }
    />
  );
}

export function AccionesRequisito({ id, activo }: { id: string; activo: boolean }) {
  const [, start] = useTransition();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label="Acciones del requisito" />}>
        <EllipsisVertical />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem render={<Link href={`?editar=${id}`} />}>Editar</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant={activo ? "destructive" : "default"}
          onClick={() =>
            start(async () => {
              const r = await cambiarActivo(id, !activo);
              if (r?.error) toast.error(r.error);
              else toast.success(activo ? "Requisito desactivado" : "Requisito reactivado");
            })
          }
        >
          {activo ? "Desactivar" : "Reactivar"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
