"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { tomarMedicion } from "./actions";
import { SubmitButton } from "@/components/submit-button";

export function TomarMedicion({ momento, existentes, variante = "default" }: { momento: "pretest" | "postest"; existentes: number; variante?: "default" | "outline" }) {
  const [estado, accion] = useActionState(tomarMedicion, undefined);
  useEffect(() => {
    if (estado?.ok) toast.success("Medición registrada", { description: estado.mensaje });
    if (estado?.error) toast.error(estado.error);
  }, [estado]);
  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (existentes > 0 && !confirm(`Ya hay ${existentes} registros de ${momento}. ¿Reemplazarlos con los valores actuales del sistema?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="momento" value={momento} />
      <SubmitButton size="sm" variant={variante} pendiente="Calculando…">
        {momento === "postest" ? "Tomar postest" : "Tomar pretest del sistema"}
      </SubmitButton>
    </form>
  );
}
