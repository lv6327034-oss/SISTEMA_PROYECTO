"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({ next }: { next?: string }) {
  const [estado, accion] = useActionState(login, undefined);
  return (
    <form action={accion} className="grid gap-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="grid gap-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="nombre@correo.pe" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <FormError mensaje={estado?.error} />
      <SubmitButton className="w-full" pendiente="Ingresando…">Ingresar</SubmitButton>
    </form>
  );
}
