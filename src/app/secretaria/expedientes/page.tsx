import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, TriangleAlert, X } from "lucide-react";
import { requireRol } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { diasEntre, fecha } from "@/lib/formato";
import { PageHeader } from "@/components/page-header";
import { EstadoBadge } from "@/components/estado-badge";
import { LinkTabs } from "@/components/link-tabs";
import { NativeSelect } from "@/components/native-select";
import { RowActions } from "@/components/row-actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pallay } from "@/components/pallay";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { EstadoExpediente } from "@/types/dominio";

export const metadata = { title: "Expedientes" };

type Fila = {
  id: string;
  codigo: string;
  estado: EstadoExpediente;
  modalidad: string;
  fecha_inicio: string;
  fecha_culminacion: string | null;
  updated_at: string;
  estudiante: { nombres: string; apellidos: string; dni: string | null } | null;
  escuela: { siglas: string | null } | null;
  etapas: { estado: string; etapa: { nombre: string; orden: number } }[];
  documentos: { estado: string }[];
};

const POR_PAGINA = 10;
const sinActividad = (f: Fila) => diasEntre(f.updated_at) > 15 && f.estado !== "titulado";
const porRevisar = (f: Fila) => f.documentos.some((d) => d.estado === "registrado" || d.estado === "en_revision");
const VISTAS: Record<string, (f: Fila) => boolean> = {
  todos: () => true,
  revisar: porRevisar,
  observados: (f) => f.estado === "observado",
  inactivos: sinActividad,
};

export default async function ExpedientesPage({ searchParams }: PageProps<"/secretaria/expedientes">) {
  const perfil = await requireRol("secretaria", "director");
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const vista = str("v") in VISTAS ? str("v") : "todos";
  const q = str("q").trim();
  const etapa = str("etapa");
  const pagina = Math.max(1, Number(str("p")) || 1);

  const supabase = await createClient();
  const [{ data }, { data: etapasCat }] = await Promise.all([
    supabase
      .from("expedientes")
      .select(
        "id, codigo, estado, modalidad, fecha_inicio, fecha_culminacion, updated_at, estudiante:profiles!expedientes_estudiante_id_fkey(nombres, apellidos, dni), escuela:escuelas(siglas), etapas:expediente_etapas(estado, etapa:etapas(nombre, orden)), documentos(estado)",
      )
      .order("updated_at", { ascending: false }),
    supabase.from("etapas").select("nombre, orden").order("orden"),
  ]);

  const base = ((data ?? []) as unknown as Fila[]).filter((f) => {
    const actual = f.etapas.find((e) => e.estado === "en_curso");
    if (etapa && actual?.etapa.nombre !== etapa) return false;
    if (!q) return true;
    const t = q.toLowerCase();
    return [f.codigo, f.estudiante?.nombres, f.estudiante?.apellidos, f.estudiante?.dni].some((v) => v?.toLowerCase().includes(t));
  });
  const cuenta = (v: string) => base.filter(VISTAS[v]).length;
  const filas = base.filter(VISTAS[vista]);
  const paginas = Math.max(1, Math.ceil(filas.length / POR_PAGINA));
  const visibles = filas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const url = (cambios: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const val = { v: vista, q, etapa, p: pagina, ...cambios };
    Object.entries(val).forEach(([k, v]) => v && v !== "todos" && !(k === "p" && v === 1) && p.set(k, String(v)));
    const s = p.toString();
    return s ? `?${s}` : "?";
  };
  const escuela = perfil.rol === "director" ? "todas las escuelas" : perfil.escuela?.siglas ?? perfil.escuela?.nombre;

  return (
    <>
      <PageHeader titulo="Expedientes" descripcion={`${base.length} expedientes de ${escuela}, ordenados por última actividad`} />

      <div className="flex flex-col gap-3">
        <LinkTabs
          label="Vistas"
          tabs={[
            { href: url({ v: "todos", p: 1 }), label: "Todos", activo: vista === "todos", contador: base.length },
            { href: url({ v: "revisar", p: 1 }), label: "Por revisar", activo: vista === "revisar", contador: cuenta("revisar") },
            { href: url({ v: "observados", p: 1 }), label: "Observados", activo: vista === "observados", contador: cuenta("observados") },
            { href: url({ v: "inactivos", p: 1 }), label: "Sin actividad", activo: vista === "inactivos", contador: cuenta("inactivos") },
          ]}
        />

        <form className="flex flex-wrap items-center gap-2" role="search">
          {vista !== "todos" && <input type="hidden" name="v" value={vista} />}
          <Input name="q" defaultValue={q} placeholder="Filtrar por código, nombre o DNI…" className="h-8 w-full sm:w-64" aria-label="Filtrar expedientes" />
          <NativeSelect name="etapa" defaultValue={etapa} wrapperClassName="w-full sm:w-56" className="h-8" aria-label="Etapa actual">
            <option value="">Todas las etapas</option>
            {(etapasCat ?? []).map((e) => <option key={e.orden} value={e.nombre}>{e.nombre}</option>)}
          </NativeSelect>
          <Button type="submit" variant="outline" size="sm">Filtrar</Button>
          {(q || etapa) && <Link href={url({ q: "", etapa: "", p: 1 })} className={buttonVariants({ variant: "ghost", size: "sm" })}>Limpiar<X /></Link>}
        </form>

        <div className="hidden overflow-hidden rounded-lg border md:block">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="pl-4">Expediente</TableHead>
                <TableHead>Estudiante</TableHead>
                <TableHead>Etapa actual</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Días</TableHead>
                <TableHead>Última actividad</TableHead>
                <TableHead className="w-12"><span className="sr-only">Acciones</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibles.length === 0 && (
                <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">No hay expedientes en esta vista.</TableCell></TableRow>
              )}
              {visibles.map((f) => {
                const actual = f.etapas.find((e) => e.estado === "en_curso");
                const completas = f.etapas.filter((e) => e.estado === "completada").length;
                const inactivo = sinActividad(f);
                return (
                  <TableRow key={f.id}>
                    <TableCell className="pl-4">
                      <Link href={`/secretaria/expedientes/${f.id}`} className="font-mono text-sm font-semibold text-indigo underline decoration-indigo/25 underline-offset-4 hover:decoration-indigo">{f.codigo}</Link>
                      {perfil.rol === "director" && f.escuela?.siglas && <div className="text-xs text-muted-foreground">{f.escuela.siglas}</div>}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-indigo/10 text-[11px] font-semibold text-indigo">
                          {(f.estudiante?.nombres.charAt(0) ?? "") + (f.estudiante?.apellidos.charAt(0) ?? "")}
                        </span>
                        <div>
                          <div className="font-medium">{f.estudiante?.apellidos}, {f.estudiante?.nombres}</div>
                          <div className="text-xs text-muted-foreground">DNI {f.estudiante?.dni ?? "—"}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1.5">
                        <span>{actual?.etapa.nombre ?? "Concluido"}</span>
                        <span className="flex items-center gap-2">
                          <Pallay tamano="sm" sobre="claro" observada={f.estado === "observado"} etapas={[...f.etapas].sort((a, b) => a.etapa.orden - b.etapa.orden).map((e) => ({ nombre: e.etapa.nombre, estado: e.estado as "pendiente" | "en_curso" | "completada" }))} />
                          <span className="text-xs text-muted-foreground tabular-nums">{completas}/{f.etapas.length}</span>
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <EstadoBadge estado={f.estado} />
                      {porRevisar(f) && <div className="mt-1 text-xs text-muted-foreground">Documentos por revisar</div>}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{diasEntre(f.fecha_inicio, f.fecha_culminacion)}</TableCell>
                    <TableCell>
                      <span className={cn("flex items-center gap-1.5", inactivo ? "font-medium" : "text-muted-foreground")}>
                        {inactivo && <TriangleAlert className="size-4 text-qolle-ink" aria-label="Sin actividad reciente" />}
                        {fecha(f.updated_at)}
                      </span>
                    </TableCell>
                    <TableCell className="pr-4">
                      <RowActions
                        items={[
                          { href: `/secretaria/expedientes/${f.id}`, label: "Abrir expediente" },
                          { href: `/investigacion/ficha/${f.id}`, label: "Ficha de análisis" },
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>


        <ul className="divide-y overflow-hidden rounded-lg border bg-card md:hidden">
          {visibles.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">No hay expedientes en esta vista.</li>}
          {visibles.map((f) => {
            const actual = f.etapas.find((e) => e.estado === "en_curso");
            const completas = f.etapas.filter((e) => e.estado === "completada").length;
            const inactivo = sinActividad(f);
            return (
              <li key={f.id}>
                <Link href={`/secretaria/expedientes/${f.id}`} className="flex flex-col gap-2 px-4 py-3 active:bg-muted/60">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate font-medium">{f.estudiante?.apellidos}, {f.estudiante?.nombres}</span>
                    <span className="font-mono text-sm font-semibold text-indigo">{f.codigo}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <Pallay tamano="sm" sobre="claro" observada={f.estado === "observado"} etapas={[...f.etapas].sort((a, b) => a.etapa.orden - b.etapa.orden).map((e) => ({ nombre: e.etapa.nombre, estado: e.estado as "pendiente" | "en_curso" | "completada" }))} />
                    <span className="text-xs text-muted-foreground tabular-nums">{completas}/{f.etapas.length}</span>
                    <EstadoBadge estado={f.estado} className="ml-auto" />
                  </span>
                  <span className="flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
                    <span className="truncate">{actual?.etapa.nombre ?? "Concluido"}{porRevisar(f) && " · documentos por revisar"}</span>
                    <span className={cn("flex shrink-0 items-center gap-1 tabular-nums", inactivo && "font-medium text-foreground")}>
                      {inactivo && <TriangleAlert className="size-3.5 text-qolle-ink" aria-label="Sin actividad reciente" />}
                      {diasEntre(f.fecha_inicio, f.fecha_culminacion)} d · {fecha(f.updated_at)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
          <span className="text-muted-foreground">{filas.length} expediente(s) en esta vista</span>
          <div className="flex items-center gap-4">
            <span className="font-medium">Página {pagina} de {paginas}</span>
            <div className="flex items-center gap-1.5">
              {[
                { p: 1, icon: ChevronsLeft, label: "Primera página", off: pagina <= 1 },
                { p: pagina - 1, icon: ChevronLeft, label: "Página anterior", off: pagina <= 1 },
                { p: pagina + 1, icon: ChevronRight, label: "Página siguiente", off: pagina >= paginas },
                { p: paginas, icon: ChevronsRight, label: "Última página", off: pagina >= paginas },
              ].map(({ p, icon: Icono, label, off }) =>
                off ? (
                  <Button key={label} variant="outline" size="icon-sm" disabled aria-label={label}><Icono /></Button>
                ) : (
                  <Link key={label} href={url({ p })} aria-label={label} className={buttonVariants({ variant: "outline", size: "icon-sm" })}><Icono /></Link>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
