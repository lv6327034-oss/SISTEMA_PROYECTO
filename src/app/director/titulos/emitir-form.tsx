"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { emitirTitulo } from "../actions";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";

export function EmitirForm({ expedienteId, hoy, nombre }: { expedienteId: string; hoy: string; nombre: string }) {
  const [estado, accion] = useActionState(emitirTitulo, undefined);
  useEffect(() => {
    if (estado?.ok) toast.success("Título emitido", { description: nombre });
    if (estado?.error) toast.error(estado.error);
  }, [estado, nombre]);
  return (
    <form action={accion} className="flex flex-wrap items-center justify-end gap-2">
      <input type="hidden" name="expediente_id" value={expedienteId} />
      <Input name="numero_registro" placeholder="T-2026-0000" required className="h-8 w-36 font-mono" aria-label={`Número de registro de ${nombre}`} />
      <Input name="fecha_emision" type="date" defaultValue={hoy} required className="h-8 w-40" aria-label={`Fecha de emisión de ${nombre}`} />
      <SubmitButton size="sm" pendiente="Emitiendo…">Emitir título</SubmitButton>
    </form>
  );
}
