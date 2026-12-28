"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { guardarBaremo } from "../actions";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Baremo } from "@/types/dominio";

/** Fila editable de baremo (solo Dirección). */
export function BaremoFila({ baremo, nombre }: { baremo: Baremo; nombre: string }) {
  const [estado, accion] = useActionState(guardarBaremo, undefined);
  const id = `bm-${baremo.dimension}`;
  useEffect(() => {
    if (estado?.ok) toast.success("Baremo actualizado", { description: nombre });
    if (estado?.error) toast.error(estado.error);
  }, [estado, nombre]);
  return (
    <TableRow>
      <TableCell className="pl-4 font-medium">
        {nombre}
        <form id={id} action={accion} className="hidden"><input type="hidden" name="dimension" value={baremo.dimension} /></form>
      </TableCell>
      <TableCell><Input form={id} name="etiqueta_bajo" defaultValue={baremo.etiqueta_bajo} className="h-8 w-28" aria-label={`${nombre}: etiqueta nivel 1`} /></TableCell>
      <TableCell><Input form={id} name="corte_medio" type="number" step="0.01" defaultValue={baremo.corte_medio} className="h-8 w-20 tabular-nums" aria-label={`${nombre}: corte nivel 2`} /></TableCell>
      <TableCell><Input form={id} name="etiqueta_medio" defaultValue={baremo.etiqueta_medio} className="h-8 w-28" aria-label={`${nombre}: etiqueta nivel 2`} /></TableCell>
      <TableCell><Input form={id} name="corte_alto" type="number" step="0.01" defaultValue={baremo.corte_alto} className="h-8 w-20 tabular-nums" aria-label={`${nombre}: corte nivel 3`} /></TableCell>
      <TableCell><Input form={id} name="etiqueta_alto" defaultValue={baremo.etiqueta_alto} className="h-8 w-28" aria-label={`${nombre}: etiqueta nivel 3`} /></TableCell>
      <TableCell className="pr-4 text-right"><SubmitButton form={id} size="sm" variant="outline" pendiente="…">Guardar</SubmitButton></TableCell>
    </TableRow>
  );
}
