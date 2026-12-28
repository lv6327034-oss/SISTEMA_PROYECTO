"use client";

import { useActionState, useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { avanzarEtapa, revisarDocumento, revisarRequisito, resolverObservacion, type Resultado } from "../../actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TableCell, TableRow } from "@/components/ui/table";

function useToastOk(estado: Resultado, mensaje: string) {
  useEffect(() => {
    if (estado?.ok) toast.success(mensaje);
  }, [estado, mensaje]);
}

/**
 * Fila de requisito con revisión en la misma línea (Validar / Observar en la celda «Revisión»).
 * Al observar, el motivo se escribe en una fila propia debajo.
 */
export function FilaRevision({
  expedienteId,
  documentoId,
  expedienteRequisitoId,
  info,
  estado,
}: {
  expedienteId: string;
  documentoId?: string;
  expedienteRequisitoId?: string;
  info: React.ReactNode;
  estado: React.ReactNode;
}) {
  const esDoc = Boolean(documentoId);
  const [observando, setObservando] = useState(false);
  const [resultado, accion] = useActionState(async (prev: Resultado, fd: FormData) => {
    const r = await (esDoc ? revisarDocumento : revisarRequisito)(prev, fd);
    if (r?.ok) setObservando(false);
    return r;
  }, undefined);
  useToastOk(resultado, "Revisión registrada");
  useEffect(() => {
    if (resultado?.error) toast.error(resultado.error);
  }, [resultado]);
  const idMotivo = `motivo-${documentoId ?? expedienteRequisitoId}`;
  const ocultos = (
    <>
      <input type="hidden" name="expediente_id" value={expedienteId} />
      {esDoc ? <input type="hidden" name="documento_id" value={documentoId} /> : <input type="hidden" name="expediente_requisito_id" value={expedienteRequisitoId} />}
    </>
  );

  return (
    <>
      <TableRow data-state={observando ? "selected" : undefined}>
        <TableCell className="py-3 pl-4 whitespace-normal">{info}</TableCell>
        <TableCell>{estado}</TableCell>
        <TableCell className="pr-4 text-right">
          {!observando && (
            <form action={accion} className="inline-flex gap-1.5">
              {ocultos}
              <Button type="button" variant="outline" size="sm" onClick={() => setObservando(true)}>Observar</Button>
              <SubmitButton size="sm" name="estado" value={esDoc ? "validado" : "aprobado"} pendiente="Guardando…">
                <Check />{esDoc ? "Validar" : "Aprobar"}
              </SubmitButton>
            </form>
          )}
        </TableCell>
      </TableRow>
      {observando && (
        <TableRow className="bg-muted/40 hover:bg-muted/40">
          <TableCell colSpan={3} className="px-4 pt-3 pb-4 whitespace-normal">
            <form action={accion} className="grid gap-2.5">
              {ocultos}
              <Label htmlFor={idMotivo}>Motivo de la observación</Label>
              <Textarea id={idMotivo} name="comentario" required autoFocus placeholder="Qué debe corregir el estudiante" className="bg-card" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] text-muted-foreground">El estudiante recibirá una notificación al instante.</span>
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setObservando(false)}>Cancelar</Button>
                  <SubmitButton size="sm" variant="atender" name="estado" value="observado" pendiente="Enviando…">Enviar observación</SubmitButton>
                </div>
              </div>
              <FormError mensaje={resultado?.error} />
            </form>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

export function AvanzarEtapaBoton({ expedienteId, bloqueado }: { expedienteId: string; bloqueado: boolean }) {
  const [estado, accion] = useActionState(avanzarEtapa, undefined);
  useToastOk(estado, "Etapa completada");
  useEffect(() => {
    if (estado?.error) toast.error(estado.error);
  }, [estado]);
  return (
    <form action={accion}>
      <input type="hidden" name="expediente_id" value={expedienteId} />
      <SubmitButton disabled={bloqueado} pendiente="Completando…" variant="inverse">Completar etapa<ArrowRight /></SubmitButton>
    </form>
  );
}

export function LevantarObservacion({ expedienteId, observacionId }: { expedienteId: string; observacionId: string }) {
  return (
    <form action={resolverObservacion}>
      <input type="hidden" name="observacion_id" value={observacionId} />
      <input type="hidden" name="expediente_id" value={expedienteId} />
      <SubmitButton variant="outline" size="sm" pendiente="Levantando…">Levantar observación</SubmitButton>
    </form>
  );
}
