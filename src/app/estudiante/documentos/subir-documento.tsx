"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileText, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { NativeSelect } from "@/components/native-select";
import { cn } from "@/lib/utils";
import { registrarDocumento } from "../actions";

const TIPOS = ["application/pdf", "image/png", "image/jpeg"];
const MAX_MB = 10;

type Req = { id: string; nombre: string; observado: boolean };

/** Sube el archivo directo a Storage (bucket privado) y luego lo registra en la BD. */
export function SubirDocumento({ expedienteId, requisitos }: { expedienteId: string; requisitos: Req[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [requisitoId, setRequisitoId] = useState(requisitos[0]?.id ?? "");
  const [subiendo, setSubiendo] = useState<{ nombre: string; pct: number } | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [, startTransition] = useTransition();
  const router = useRouter();

  if (requisitos.length === 0) return null;

  async function subir(file: File) {
    const req = requisitos.find((r) => r.id === requisitoId);
    if (!req) return toast.error("Selecciona un requisito");
    if (!TIPOS.includes(file.type)) return toast.error("Solo se aceptan archivos PDF, PNG o JPG");
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`El archivo supera ${MAX_MB} MB`);

    setSubiendo({ nombre: file.name, pct: 30 });
    try {
      const limpio = file.name.normalize("NFD").replace(/[^\w.-]+/g, "_");
      const path = `${expedienteId}/${req.id}/${Date.now()}-${limpio}`;
      const { error } = await createClient().storage.from("expedientes").upload(path, file, { contentType: file.type });
      if (error) throw new Error(error.message);
      setSubiendo({ nombre: file.name, pct: 80 });

      const res = await registrarDocumento({ expediente_id: expedienteId, requisito_id: req.id, nombre: file.name, storage_path: path });
      if (res?.error) throw new Error(res.error);

      toast.success("Documento registrado", { description: req.nombre });
      startTransition(() => router.refresh());
    } catch (err) {
      toast.error("No se pudo subir el documento", { description: (err as Error).message });
    } finally {
      setSubiendo(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Subir documento</CardTitle>
        <CardDescription>PDF, PNG o JPG de hasta 10 MB. Si el documento fue observado se guarda como nueva versión.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="requisito">Requisito</Label>
            <NativeSelect id="requisito" value={requisitoId} onChange={(e) => setRequisitoId(e.target.value)}>
              {requisitos.map((r) => <option key={r.id} value={r.id}>{r.nombre}{r.observado ? " (observado)" : ""}</option>)}
            </NativeSelect>
          </div>
          {subiendo && (
            <div className="flex items-center gap-3 rounded-lg border px-3 py-2.5">
              <FileText className="size-4 text-muted-foreground" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex justify-between gap-2 text-sm"><span className="truncate font-medium">{subiendo.nombre}</span><span className="text-xs text-muted-foreground tabular-nums">{subiendo.pct}%</span></div>
                <Progress value={subiendo.pct} aria-label="Progreso de subida" />
              </div>
              <Button variant="ghost" size="icon-sm" disabled aria-label="Subiendo"><X /></Button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={(e) => {
            e.preventDefault();
            setArrastrando(false);
            const f = e.dataTransfer.files?.[0];
            if (f) subir(f);
          }}
          disabled={!!subiendo}
          className={cn(
            "flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 p-6 text-center transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60",
            arrastrando && "border-foreground/40 bg-muted",
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full border bg-background"><Upload className="size-4" /></span>
          <span className="text-sm font-medium">Arrastra tu archivo o haz clic para seleccionarlo</span>
          <span className="text-xs text-muted-foreground">PDF, PNG o JPG · máximo 10 MB</span>
        </button>
        <input
          ref={input}
          type="file"
          accept={TIPOS.join(",")}
          className="hidden"
          aria-label="Seleccionar archivo"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) subir(f);
          }}
        />
      </CardContent>
    </Card>
  );
}
