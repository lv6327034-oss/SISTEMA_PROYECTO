"use client";

import { useActionState } from "react";
import { registro } from "../actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { NativeSelect } from "@/components/native-select";
import type { Escuela } from "@/types/dominio";

export function RegistroForm({ escuelas }: { escuelas: Escuela[] }) {
  const [estado, accion] = useActionState(registro, undefined);
  return (
    <form action={accion} className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="nombres">Nombres</Label><Input id="nombres" name="nombres" autoComplete="given-name" required /></div>
        <div className="grid gap-2"><Label htmlFor="apellidos">Apellidos</Label><Input id="apellidos" name="apellidos" autoComplete="family-name" required /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="dni">DNI</Label><Input id="dni" name="dni" inputMode="numeric" maxLength={8} pattern="\d{8}" required /></div>
        <div className="grid gap-2"><Label htmlFor="programa">Programa de estudios</Label><Input id="programa" name="programa" placeholder="Computación e Informática" required /></div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="escuela_id">Escuela</Label>
        <NativeSelect id="escuela_id" name="escuela_id" required defaultValue="">
          <option value="" disabled>Selecciona tu escuela</option>
          {escuelas.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </NativeSelect>
        <p className="text-[13px] text-muted-foreground">Define la lista de requisitos que verás en tu expediente.</p>
      </div>
      <Separator />
      <div className="grid gap-2"><Label htmlFor="email">Correo electrónico</Label><Input id="email" name="email" type="email" autoComplete="email" placeholder="nombre@correo.pe" required /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="password">Contraseña</Label><Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required /></div>
        <div className="grid gap-2"><Label htmlFor="confirmar">Confirmar contraseña</Label><Input id="confirmar" name="confirmar" type="password" autoComplete="new-password" required /></div>
      </div>
      <p className="-mt-2 text-[13px] text-muted-foreground">Debe tener al menos 8 caracteres.</p>
      <FormError mensaje={estado?.error} />
      <SubmitButton className="w-full" pendiente="Creando cuenta…">Crear cuenta</SubmitButton>
    </form>
  );
}
