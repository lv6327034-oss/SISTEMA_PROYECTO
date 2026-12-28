"use client";

import { useActionState } from "react";
import { responderObservacion } from "../actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ResponderForm({ observacionId, adjuntar }: { observacionId: string; adjuntar?: React.ReactNode }) {
  const [estado, accion] = useActionState(responderObservacion, undefined);
  if (estado?.ok) return <p className="text-sm text-muted-foreground">Respuesta enviada a Secretaría.</p>;
  const id = `resp-${observacionId}`;
  return (
    <form action={accion} className="grid gap-2.5">
      <input type="hidden" name="observacion_id" value={observacionId} />
      <Label htmlFor={id}>Tu respuesta</Label>
      <Textarea id={id} name="respuesta" placeholder="Describe la corrección que realizaste…" required className="bg-background" />
      <FormError mensaje={estado?.error} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        {adjuntar ?? <span />}
        <SubmitButton size="sm" pendiente="Enviando…">Enviar respuesta</SubmitButton>
      </div>
    </form>
  );
}
