"use client";

import { useActionState } from "react";
import { iniciarExpediente } from "../actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";

export function IniciarExpedienteForm() {
  const [estado, accion] = useActionState(iniciarExpediente, undefined);
  return (
    <form action={accion} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="modalidad">Modalidad de titulación</Label>
        <NativeSelect id="modalidad" name="modalidad" defaultValue="Tesis">
          <option>Tesis</option>
          <option>Trabajo de suficiencia profesional</option>
          <option>Examen de suficiencia profesional</option>
        </NativeSelect>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="titulo_trabajo">Título del trabajo (opcional)</Label>
        <Input id="titulo_trabajo" name="titulo_trabajo" maxLength={300} />
      </div>
      <FormError mensaje={estado?.error} />
      <SubmitButton pendiente="Creando expediente…">Iniciar trámite de titulación</SubmitButton>
    </form>
  );
}
