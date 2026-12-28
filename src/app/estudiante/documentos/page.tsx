import { FileText } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { getMiExpediente, ultimaVersionPorRequisito, urlsFirmadas } from "@/lib/data/expediente";
import { fechaHora } from "@/lib/formato";
import { PageHeader } from "@/components/page-header";
import { EstadoBadge } from "@/components/estado-badge";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SinExpediente } from "../_components/sin-expediente";
import { SubirDocumento } from "./subir-documento";

export const metadata = { title: "Documentos" };

/** Dimensión 2 · Gestión documental: carga, versiones y estado de revisión. */
export default async function DocumentosPage() {
  const perfil = await requireRol("estudiante");
  const exp = await getMiExpediente(perfil.id);
  if (!exp) return <SinExpediente />;

  const ultimas = ultimaVersionPorRequisito(exp.documentos);
  const urls = await urlsFirmadas(exp.documentos.map((d) => d.storage_path));
  const cerrado = exp.estado === "culminado" || exp.estado === "titulado";
  const lista = [...ultimas.values()];
  const cuenta = (e: string[]) => lista.filter((d) => e.includes(d.estado)).length;
  const porSubir = exp.requisitos
    .filter((q) => {
      const d = ultimas.get(q.requisito_id);
      return !d || d.estado === "observado";
    })
    .map((q) => ({ id: q.requisito_id, nombre: q.requisito.nombre, observado: ultimas.get(q.requisito_id)?.estado === "observado" }));

  return (
    <>
      <PageHeader
        titulo="Documentos"
        descripcion={`${exp.documentos.length} archivos · ${cuenta(["validado"])} validados · ${cuenta(["registrado", "en_revision"])} por revisar · ${cuenta(["observado"])} observados`}
      />

      {!cerrado && <SubirDocumento expedienteId={exp.id} requisitos={porSubir} />}

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="pl-4">Requisito</TableHead>
              <TableHead>Archivo</TableHead>
              <TableHead>Versión</TableHead>
              <TableHead>Subido</TableHead>
              <TableHead className="pr-4">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {exp.requisitos.map((q) => {
              const d = ultimas.get(q.requisito_id);
              const previas = exp.documentos.filter((x) => x.requisito_id === q.requisito_id && x.id !== d?.id).length;
              return (
                <TableRow key={q.id} id={`req-${q.requisito_id}`} className="scroll-mt-24">
                  <TableCell className="max-w-64 truncate pl-4 font-medium">{q.requisito.nombre}</TableCell>
                  <TableCell>
                    {d ? (
                      <span className="flex items-center gap-2">
                        <FileText className="size-4 shrink-0 text-muted-foreground" />
                        {urls.get(d.storage_path) ? (
                          <a href={urls.get(d.storage_path)} target="_blank" rel="noreferrer" className="max-w-56 truncate underline decoration-border underline-offset-4 hover:decoration-foreground">{d.nombre}</a>
                        ) : (
                          <span className="max-w-56 truncate">{d.nombre}</span>
                        )}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Sin documento</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {d && <Badge variant="outline" className="font-mono">v{d.version}</Badge>}
                    {previas > 0 && <span className="ml-2 text-xs text-muted-foreground">{previas} anterior{previas > 1 ? "es" : ""}</span>}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{d ? fechaHora(d.subido_at) : "—"}</TableCell>
                  <TableCell className="pr-4">{d ? <EstadoBadge estado={d.estado} /> : <EstadoBadge estado="pendiente" />}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
