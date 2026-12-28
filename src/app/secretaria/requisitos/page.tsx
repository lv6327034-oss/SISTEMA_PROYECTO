import { Info } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { AccionesRequisito, ObligatorioSwitch } from "./controles";
import { RequisitoForm } from "./requisito-form";
import type { Requisito } from "@/types/dominio";

export const metadata = { title: "Catálogo de requisitos" };

export default async function CatalogoRequisitos({ searchParams }: PageProps<"/secretaria/requisitos">) {
  const perfil = await requireRol("secretaria", "director");
  const { editar } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("requisitos").select("*").eq("escuela_id", perfil.escuela_id ?? "").order("orden");
  const requisitos = (data ?? []) as Requisito[];
  const activos = requisitos.filter((r) => r.activo).length;
  const enEdicion = requisitos.find((r) => r.id === editar);

  return (
    <>
      <PageHeader
        titulo="Catálogo de requisitos"
        descripcion={`Forman la lista de verificación de cada expediente nuevo de ${perfil.escuela?.siglas ?? perfil.escuela?.nombre ?? "tu escuela"}`}
      />

      <Alert>
        <Info />
        <AlertTitle>Los cambios aplican a expedientes nuevos</AlertTitle>
        <AlertDescription>Los expedientes en curso conservan la lista con la que se iniciaron.</AlertDescription>
      </Alert>

      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
          <p className="text-sm text-muted-foreground">{activos} activos · {requisitos.length - activos} inactivos</p>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="w-10 pl-4">#</TableHead>
                  <TableHead>Requisito</TableHead>
                  <TableHead>Obligatorio</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="w-12"><span className="sr-only">Acciones</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requisitos.length === 0 && (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">Aún no hay requisitos.</TableCell></TableRow>
                )}
                {requisitos.map((r) => (
                  <TableRow key={r.id} data-state={r.id === editar ? "selected" : undefined}>
                    <TableCell className="pl-4 text-muted-foreground tabular-nums">{r.orden}</TableCell>
                    <TableCell className="py-2.5 whitespace-normal">
                      <div className={cn("font-medium", !r.activo && "text-muted-foreground")}>{r.nombre}</div>
                      {r.descripcion && <div className="text-[13px] text-muted-foreground">{r.descripcion}</div>}
                    </TableCell>
                    <TableCell><ObligatorioSwitch id={r.id} valor={r.obligatorio} nombre={r.nombre} /></TableCell>
                    <TableCell><Badge variant={r.activo ? "outline" : "secondary"}>{r.activo ? "Activo" : "Inactivo"}</Badge></TableCell>
                    <TableCell className="pr-3"><AccionesRequisito id={r.id} activo={r.activo} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
        <div className="min-w-0 flex-[1_1_300px]">
          <RequisitoForm requisito={enEdicion} siguienteOrden={(requisitos.at(-1)?.orden ?? 0) + 1} />
        </div>
      </div>
    </>
  );
}
