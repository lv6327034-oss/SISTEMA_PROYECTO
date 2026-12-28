"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { guardarRequisito } from "../actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Requisito } from "@/types/dominio";

export function RequisitoForm({ requisito, siguienteOrden }: { requisito?: Requisito; siguienteOrden: number }) {
  const [estado, accion] = useActionState(guardarRequisito, undefined);
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (!estado?.ok) return;
    toast.success(requisito ? "Requisito actualizado" : "Requisito agregado");
    if (requisito) router.replace("?");
    else ref.current?.reset();
  }, [estado, requisito, router]);

  return (
    <Card key={requisito?.id ?? "nuevo"}>
      <CardHeader>
        <CardTitle>{requisito ? "Editar requisito" : "Nuevo requisito"}</CardTitle>
        <CardDescription>{requisito ? "Los cambios se ven en los expedientes nuevos" : "Se añadirá al final de la lista"}</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={ref} action={accion} className="grid gap-4">
          <input type="hidden" name="id" value={requisito?.id ?? ""} />
          <input type="hidden" name="orden" value={requisito?.orden ?? siguienteOrden} />
          <div className="grid gap-2">
            <Label htmlFor="r-nombre">Nombre</Label>
            <Input id="r-nombre" name="nombre" defaultValue={requisito?.nombre} placeholder="Constancia de prácticas" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="r-desc">Descripción</Label>
            <Textarea id="r-desc" name="descripcion" defaultValue={requisito?.descripcion ?? ""} placeholder="Qué debe presentar el estudiante y en qué formato" />
            <p className="text-[13px] text-muted-foreground">El estudiante la verá en su lista de requisitos.</p>
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3">
            <span>
              <span className="block text-sm font-medium">Obligatorio</span>
              <span className="block text-[13px] text-muted-foreground">Bloquea el avance si no está aprobado</span>
            </span>
            <Switch name="obligatorio" value="on" defaultChecked={requisito?.obligatorio ?? true} />
          </label>
          <FormError mensaje={estado?.error} />
          <div className="flex gap-2">
            <SubmitButton className="flex-1" pendiente="Guardando…">{requisito ? "Guardar cambios" : <><Plus />Agregar requisito</>}</SubmitButton>
            {requisito && <Link href="?" className={buttonVariants({ variant: "outline" })}>Cancelar</Link>}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
