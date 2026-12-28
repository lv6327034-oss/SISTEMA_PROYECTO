import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Esqueletos de carga: uno por pantalla, con la misma retícula, tarjetas y
 * columnas que la página real para que nada salte cuando llegan los datos.
 * El brillo y la aparición diferida (no parpadea en cargas rápidas) viven en
 * globals.css bajo `.esqueleto`.
 */

/* ───────────── piezas ───────────── */

function B({ className }: { className?: string }) {
  return <Skeleton className={cn("h-3.5 rounded-[4px] bg-foreground/[0.075]", className)} />;
}

/** Contenedor accesible: un solo anuncio "Cargando…", el dibujo queda oculto al lector. */
function Marco({ nombre, children, className }: { nombre: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" data-esqueleto={nombre} className={cn("esqueleto flex flex-col gap-6", className)}>
      <span className="sr-only">Cargando…</span>
      <div aria-hidden className="contents">{children}</div>
    </div>
  );
}

/** Igual que <PageHeader>: título, descripción y acción a la derecha. */
function Cabecera({ accion, titulo = "w-44", desc = "w-80" }: { accion?: string; titulo?: string; desc?: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <B className={cn("h-7 max-w-full", titulo)} />
        <B className={cn("h-3.5 max-w-full", desc)} />
      </div>
      {accion && <B className={cn("h-8 rounded-md", accion)} />}
    </div>
  );
}

function Tarjeta({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm", className)}>{children}</div>;
}

function TituloTarjeta({ titulo = "w-32", desc = "w-64", accion }: { titulo?: string; desc?: string | null; accion?: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <B className={cn("h-4 max-w-full", titulo)} />
        {desc && <B className={cn("h-3 max-w-full", desc)} />}
      </div>
      {accion && <B className={cn("h-7 shrink-0 rounded-md", accion)} />}
    </div>
  );
}

/** Igual que <LinkTabs>: la primera pestaña subrayada. */
function Pestanas({ anchos = ["w-16", "w-24", "w-24", "w-20"] }: { anchos?: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1 border-b">
      {anchos.map((w, i) => (
        <div key={i} className={cn("shrink-0 px-1 pb-2.5", i === 0 && "-mb-px border-b-2 border-foreground/15")}>
          <B className={cn("h-4", w)} />
        </div>
      ))}
    </div>
  );
}

type Celda = "texto" | "texto2" | "badge" | "boton" | "num" | "avatar" | "mono" | "etapa" | "input" | "switch" | "menu" | "icono";
type Col = { f: number; c: Celda; movil?: boolean; der?: boolean };

const ANCHOS = ["w-[72%]", "w-[58%]", "w-[66%]", "w-[50%]", "w-[80%]", "w-[62%]"];

function Contenido({ c, i }: { c: Celda; i: number }) {
  const w = ANCHOS[i % ANCHOS.length];
  switch (c) {
    case "texto2":
      return <div className="flex w-full flex-col gap-1.5"><B className={w} /><B className="h-3 w-[45%] opacity-70" /></div>;
    case "badge":
      return <B className="h-5 w-[5.5rem] rounded-md" />;
    case "boton":
      return <B className="h-7 w-14 rounded-md" />;
    case "num":
      return <B className="w-8" />;
    case "mono":
      return <B className="w-24" />;
    case "avatar":
      return (
        <div className="flex w-full items-center gap-2.5">
          <B className="size-7 shrink-0 rounded-md" />
          <div className="flex flex-1 flex-col gap-1.5"><B className={w} /><B className="h-3 w-[50%] opacity-70" /></div>
        </div>
      );
    case "etapa":
      return <div className="flex w-full flex-col gap-1.5"><B className={w} /><BandaMini /></div>;
    case "input":
      return <B className="h-7 w-full rounded-md" />;
    case "switch":
      return <B className="h-4 w-7 rounded-full" />;
    case "menu":
      return <B className="size-5 rounded-md" />;
    case "icono":
      return <div className="flex w-full items-center gap-2"><B className="size-4 shrink-0" /><B className={w} /></div>;
    default:
      return <B className={w} />;
  }
}

/** Tabla con cabecera muted como <Table> dentro de `rounded-lg border`. */
function Tabla({ cols, filas = 8, alto = "h-14", className }: { cols: Col[]; filas?: number; alto?: string; className?: string }) {
  const celda = (col: Col) => cn("min-w-0 items-center", col.movil === false ? "hidden md:flex" : "flex", col.der && "justify-end");
  return (
    <div className={cn("overflow-hidden rounded-lg border bg-card", className)}>
      <div className="flex h-10 items-center gap-4 bg-muted px-4">
        {cols.map((col, i) => (
          <div key={i} className={celda(col)} style={{ flex: col.f }}>
            <B className="h-3 w-14 bg-foreground/[0.09]" />
          </div>
        ))}
      </div>
      {Array.from({ length: filas }, (_, r) => (
        <div key={r} className={cn("flex items-center gap-4 border-t px-4", alto)}>
          {cols.map((col, i) => (
            <div key={i} className={celda(col)} style={{ flex: col.f }}>
              <Contenido c={col.c} i={r + i} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Banda de pallay sin tejer: solo la urdimbre, a la espera del avance real. */
function Banda({ leyenda = true }: { leyenda?: boolean }) {
  return (
    <div className="mt-6 w-full" style={{ ["--warp" as string]: "rgb(230 232 242 / 0.3)" }}>
      <div className="grid h-9 grid-cols-6 gap-1">
        {Array.from({ length: 6 }, (_, i) => <span key={i} data-estado="pendiente" className="pallay-seg" />)}
      </div>
      {leyenda && (
        <div className="mt-2 grid grid-cols-6 gap-1">
          {Array.from({ length: 6 }, (_, i) => <B key={i} className={cn("h-2.5 w-3/5 bg-white/10", i > 0 && "max-sm:invisible")} />)}
        </div>
      )}
    </div>
  );
}

function BandaMini() {
  return (
    <div className="grid h-2.5 w-24 grid-cols-6 gap-0.5" style={{ ["--warp" as string]: "rgb(28 26 25 / 0.2)" }}>
      {Array.from({ length: 6 }, (_, i) => <span key={i} data-estado="pendiente" className="pallay-seg" />)}
    </div>
  );
}

/** Bloque índigo de cabecera del expediente (Mi trámite y detalle de Secretaría). */
function BloqueIndigo({ acciones = ["w-24", "w-36"], insignia }: { acciones?: string[]; insignia?: boolean }) {
  return (
    <section className="esqueleto-oscuro -mx-4 -mt-4 bg-indigo px-4 pt-5 pb-6 md:mx-0 md:mt-0 md:rounded-lg md:px-8 md:pt-7 md:pb-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-3">
            <B className="h-8 w-64 max-w-[70vw] bg-white/[0.14] md:h-9 md:w-80" />
            {insignia && <B className="h-5 w-20 rounded-md bg-white/[0.14]" />}
          </div>
          <B className="w-60 max-w-full bg-white/10" />
          <B className="w-72 max-w-full bg-white/[0.07]" />
        </div>
        <div className="hidden gap-2 sm:flex">
          {acciones.map((w, i) => <B key={i} className={cn("h-8 rounded-md", i === acciones.length - 1 ? "bg-white/20" : "bg-white/10", w)} />)}
        </div>
      </div>
      <Banda />
    </section>
  );
}

function ParCifras() {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-xl border bg-card shadow-sm">
      {[0, 1].map((i) => (
        <div key={i} className={cn("flex flex-col gap-2.5 p-4", i === 1 && "border-l")}>
          <B className="h-3 w-28" />
          <B className="h-7 w-12" />
          <B className="h-3 w-20 opacity-70" />
        </div>
      ))}
    </div>
  );
}

function FilasActividad({ n = 5, fecha = true }: { n?: number; fecha?: boolean }) {
  return (
    <div className="flex flex-col divide-y">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
          <B className="mt-0.5 size-4 shrink-0" />
          <B className={cn("flex-1", ANCHOS[(i + 2) % ANCHOS.length])} />
          {fecha && <B className="h-3 w-24 shrink-0 opacity-70" />}
        </div>
      ))}
    </div>
  );
}

/* ───────────── Estudiante ───────────── */

export function EsqueletoTramite() {
  return (
    <Marco nombre="tramite">
      <BloqueIndigo />
      <div className="lg:hidden"><ParCifras /></div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border bg-card py-4 shadow-sm">
          <div className="flex items-center justify-between px-4 pb-3"><B className="h-4 w-24" /><B className="h-3.5 w-28 opacity-70" /></div>
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="flex items-start justify-between gap-4 border-t px-4 py-3.5 first:border-t-0">
              <div className="flex flex-1 flex-col gap-1.5"><B className={["w-[44%]", "w-[58%]", "w-[66%]", "w-[50%]", "w-[62%]", "w-[40%]", "w-[54%]"][i]} /><B className="h-3 w-[40%] opacity-70" /></div>
              <B className="h-5 w-[5.5rem] rounded-md" />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-4">
          <div className="hidden lg:block"><ParCifras /></div>
          <Tarjeta className="gap-4 p-4">
            <div className="flex items-center justify-between"><B className="h-4 w-32" /><B className="h-3.5 w-16 opacity-70" /></div>
            <FilasActividad />
          </Tarjeta>
        </div>
      </div>
    </Marco>
  );
}

export function EsqueletoRequisitos() {
  return (
    <Marco nombre="requisitos">
      <Cabecera accion="w-40" titulo="w-36" desc="w-[26rem]" />
      <Tarjeta>
        <TituloTarjeta titulo="w-48" desc="w-[28rem]" accion="w-12 h-7" />
        <B className="h-2 w-full rounded-full" />
        <div className="flex flex-wrap gap-5">{["w-20", "w-24", "w-24", "w-24"].map((w, i) => <B key={i} className={cn("h-3", w)} />)}</div>
      </Tarjeta>
      <div className="flex flex-col gap-3">
        <Pestanas />
        <Tabla
          cols={[
            { f: 2.4, c: "texto2" },
            { f: 1, c: "badge" },
            { f: 1, c: "texto", movil: false },
            { f: 0.6, c: "boton", der: true, movil: false },
          ]}
        />
      </div>
    </Marco>
  );
}

export function EsqueletoDocumentos() {
  return (
    <Marco nombre="documentos">
      <Cabecera titulo="w-40" desc="w-72" />
      <Tarjeta>
        <TituloTarjeta titulo="w-32" desc="w-[30rem]" />
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div className="flex flex-col gap-2"><B className="h-3 w-16" /><B className="h-8 w-full rounded-md" /></div>
          <div className="flex h-28 flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed bg-muted/40">
            <B className="size-7 rounded-full" />
            <B className="w-56 max-w-[80%]" />
            <B className="h-3 w-32 opacity-70" />
          </div>
        </div>
      </Tarjeta>
      <Tabla
        alto="h-11"
        cols={[
          { f: 1.6, c: "texto" },
          { f: 2, c: "icono", movil: false },
          { f: 0.5, c: "num", movil: false },
          { f: 1.3, c: "texto", movil: false },
          { f: 0.9, c: "badge" },
        ]}
      />
    </Marco>
  );
}

export function EsqueletoSeguimiento() {
  return (
    <Marco nombre="seguimiento">
      <Cabecera titulo="w-44" desc="w-80" />
      <div className="flex flex-wrap items-start gap-4">
        <Tarjeta className="min-w-0 flex-[1_1_300px]">
          <TituloTarjeta titulo="w-16" desc="w-32" />
          <div className="flex flex-col">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex gap-3 pb-5 last:pb-0">
                <B className="size-4 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5"><B className={ANCHOS[(i + 1) % 6]} /><B className="h-3 w-24 opacity-70" /></div>
              </div>
            ))}
          </div>
        </Tarjeta>
        <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-4">
          <Tarjeta>
            <TituloTarjeta titulo="w-28" desc="w-64" />
            <B className="w-56 opacity-70" />
          </Tarjeta>
          <Tarjeta>
            <TituloTarjeta titulo="w-20" desc="w-72" />
            <FilasActividad n={6} />
          </Tarjeta>
        </div>
      </div>
    </Marco>
  );
}

/* ───────────── Compartido ───────────── */

export function EsqueletoNotificaciones() {
  return (
    <Marco nombre="notificaciones" className="mx-auto w-full max-w-3xl">
      <Cabecera titulo="w-48" desc="w-72" />
      <Pestanas anchos={["w-14", "w-20"]} />
      {[4, 3].map((n, g) => (
        <div key={g} className="flex flex-col gap-2">
          <B className="h-3 w-16" />
          <div className="divide-y overflow-hidden rounded-lg border bg-card">
            {Array.from({ length: n }, (_, i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-3.5">
                <B className="mt-1 size-2 shrink-0 rounded-full" />
                <B className="mt-0.5 size-4 shrink-0" />
                <div className="flex flex-1 flex-col gap-1.5"><B className={ANCHOS[(i + g) % 6]} /><B className="h-3 w-[38%] opacity-70" /></div>
                <B className="h-3 w-14 shrink-0 opacity-70" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </Marco>
  );
}

/* ───────────── Secretaría ───────────── */

export function EsqueletoExpedientes() {
  return (
    <Marco nombre="expedientes">
      <Cabecera titulo="w-44" desc="w-80" />
      <div className="flex flex-col gap-3">
        <Pestanas anchos={["w-16", "w-24", "w-24", "w-28"]} />
        <div className="flex flex-wrap items-center gap-2">
          <B className="h-8 w-full rounded-md sm:w-64" />
          <B className="h-8 w-full rounded-md sm:w-44" />
          <B className="h-8 w-16 rounded-md" />
        </div>
        <Tabla
          className="hidden md:block"
          cols={[
            { f: 0.9, c: "mono" },
            { f: 1.5, c: "avatar" },
            { f: 1.6, c: "etapa" },
            { f: 0.9, c: "badge" },
            { f: 0.35, c: "num", der: true },
            { f: 1, c: "texto" },
            { f: 0.2, c: "menu", der: true },
          ]}
          filas={10}
        />
        <div className="divide-y overflow-hidden rounded-lg border bg-card md:hidden">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex flex-col gap-3 p-4">
              <div className="flex justify-between"><B className={cn("h-4", ["w-32", "w-40", "w-36"][i % 3])} /><B className="w-24" /></div>
              <div className="flex items-center justify-between"><BandaMini /><B className="h-5 w-20 rounded-md" /></div>
              <div className="flex justify-between"><B className="h-3 w-28 opacity-70" /><B className="h-3 w-24 opacity-70" /></div>
            </div>
          ))}
        </div>
      </div>
    </Marco>
  );
}

export function EsqueletoExpediente() {
  return (
    <Marco nombre="expediente">
      <BloqueIndigo acciones={["w-20"]} insignia />
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
          <Pestanas anchos={["w-28", "w-28", "w-16"]} />
          <Tabla
            cols={[
              { f: 2.6, c: "texto2" },
              { f: 0.9, c: "badge" },
              { f: 0.6, c: "texto", der: true, movil: false },
            ]}
          />
        </div>
        <Tarjeta className="min-w-0 flex-[1_1_300px] gap-3">
          <B className="h-4 w-20" />
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex justify-between gap-4"><B className={cn("h-3", ["w-14", "w-32", "w-36", "w-28", "w-10", "w-14"][i])} /><B className="h-3 w-14" /></div>
          ))}
        </Tarjeta>
      </div>
    </Marco>
  );
}

export function EsqueletoCatalogo() {
  return (
    <Marco nombre="catalogo">
      <Cabecera titulo="w-56" desc="w-80" />
      <div className="flex items-start gap-3 rounded-lg border bg-card px-4 py-3">
        <B className="mt-0.5 size-4 shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-2"><B className="w-64 max-w-full" /><B className="h-3 w-96 max-w-full opacity-70" /></div>
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
          <B className="h-3 w-28" />
          <Tabla
            cols={[
              { f: 0.25, c: "num" },
              { f: 2.6, c: "texto2" },
              { f: 0.8, c: "switch" },
              { f: 0.6, c: "badge", movil: false },
              { f: 0.2, c: "menu", der: true },
            ]}
          />
        </div>
        <Tarjeta className="min-w-0 flex-[1_1_300px]">
          <TituloTarjeta titulo="w-28" desc="w-40" />
          <div className="flex flex-col gap-2"><B className="h-3 w-16" /><B className="h-8 w-full rounded-md" /></div>
          <div className="flex flex-col gap-2"><B className="h-3 w-20" /><B className="h-16 w-full rounded-md" /></div>
          <B className="h-14 w-full rounded-lg" />
          <B className="h-8 w-full rounded-md bg-indigo/25" />
        </Tarjeta>
      </div>
    </Marco>
  );
}

/* ───────────── Dirección ───────────── */

export function EsqueletoPanel() {
  return (
    <Marco nombre="panel">
      <Cabecera accion="w-24" titulo="w-28" desc="w-96" />
      <section className="grid gap-4 rounded-lg border bg-card p-5 md:grid-cols-[auto_minmax(0,1fr)] md:gap-8">
        <div className="flex flex-col gap-3">
          <B className="h-3 w-40" />
          <B className="h-10 w-36" />
          <B className="h-3 w-48 opacity-70" />
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2 border-l pl-3">
              <B className="h-3 w-24" />
              <B className="h-5 w-10" />
              <B className="h-3 w-16 opacity-70" />
            </div>
          ))}
        </div>
      </section>
      <Tarjeta>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-[1_1_16rem]"><TituloTarjeta titulo="w-40" desc="w-[26rem]" /></div>
          <B className="h-8 w-40 rounded-md" />
        </div>
        <div className="grid grid-cols-3 gap-x-1 gap-y-4 sm:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2" style={{ ["--warp" as string]: "rgb(28 26 25 / 0.2)" }}>
              <B className="h-5 w-5" />
              <span data-estado="pendiente" className="pallay-seg h-8" />
              <B className="h-2.5 w-3/4 opacity-70" />
            </div>
          ))}
        </div>
        <div className="border-t pt-4"><B className="h-3 w-[32rem] max-w-full" /></div>
      </Tarjeta>
      <div className="grid gap-4 lg:grid-cols-2">
        <Tarjeta>
          <TituloTarjeta titulo="w-40" desc="w-36" />
          <B className="h-3 w-full rounded-full" />
          <div className="grid grid-cols-2 gap-3">{Array.from({ length: 4 }, (_, i) => <B key={i} className="h-3 w-3/4" />)}</div>
        </Tarjeta>
        <Tarjeta>
          <TituloTarjeta titulo="w-32" desc="w-56" />
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="flex justify-between"><B className="h-3 w-40" /><B className="h-3 w-12" /></div>
              <B className="h-1.5 w-full rounded-full" />
            </div>
          ))}
        </Tarjeta>
      </div>
    </Marco>
  );
}

export function EsqueletoTitulos() {
  return (
    <Marco nombre="titulos">
      <Cabecera titulo="w-32" desc="w-96" />
      <Tarjeta>
        <TituloTarjeta titulo="w-28" desc="w-80" accion="w-6 h-5" />
        <Tabla
          filas={3}
          cols={[
            { f: 1.4, c: "avatar" },
            { f: 0.9, c: "mono", movil: false },
            { f: 0.4, c: "num", movil: false },
            { f: 0.9, c: "input", movil: false },
            { f: 0.9, c: "input", movil: false },
            { f: 0.6, c: "boton", der: true },
          ]}
        />
      </Tarjeta>
      <Tarjeta>
        <TituloTarjeta titulo="w-28" desc="w-32" accion="w-24" />
        <Tabla
          filas={6}
          alto="h-11"
          cols={[
            { f: 0.9, c: "mono" },
            { f: 1.4, c: "avatar" },
            { f: 0.9, c: "mono", movil: false },
            { f: 0.9, c: "texto", movil: false },
            { f: 0.5, c: "num", der: true },
          ]}
        />
      </Tarjeta>
    </Marco>
  );
}

/* ───────────── Investigación ───────────── */

export function EsqueletoInvestigacion() {
  return (
    <Marco nombre="investigacion">
      <Cabecera accion="w-40" titulo="w-44" desc="w-[26rem]" />
      <Pestanas anchos={["w-24", "w-20"]} />
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Tarjeta key={i}>
            <div className="flex justify-between"><B className="h-4 w-32" /><B className="h-5 w-14 rounded-md" /></div>
            <div className="flex flex-col gap-2"><B className="h-3 w-full" /><B className="h-3 w-2/3" /></div>
            <B className="h-1.5 w-full rounded-full" />
            <B className={cn("h-7 rounded-md", ["w-44", "w-36", "w-28"][i])} />
          </Tarjeta>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><B className="h-4 w-40" /><B className="h-3 w-48 opacity-70" /></div>
        <Tabla
          alto="h-11"
          cols={[
            { f: 0.3, c: "num", movil: false },
            { f: 1, c: "mono" },
            { f: 1, c: "badge" },
            { f: 1, c: "texto", movil: false },
            { f: 0.6, c: "num", der: true, movil: false },
            { f: 0.6, c: "num", der: true, movil: false },
            { f: 0.5, c: "boton", der: true },
          ]}
        />
      </div>
    </Marco>
  );
}

export function EsqueletoResultados() {
  return (
    <Marco nombre="resultados">
      <Cabecera accion="w-40" titulo="w-44" desc="w-80" />
      <Pestanas anchos={["w-24", "w-20"]} />
      <Tarjeta className="items-center py-7"><B className="w-96 max-w-full" /></Tarjeta>
      <Tarjeta>
        <TituloTarjeta titulo="w-20" desc="w-96" />
        <Tabla
          filas={5}
          cols={[
            { f: 1.6, c: "texto" },
            { f: 0.8, c: "input", movil: false },
            { f: 0.5, c: "input" },
            { f: 0.8, c: "input", movil: false },
            { f: 0.5, c: "input" },
            { f: 0.8, c: "input", movil: false },
            { f: 0.6, c: "boton", der: true },
          ]}
        />
      </Tarjeta>
    </Marco>
  );
}

export function EsqueletoFicha() {
  return (
    <Marco nombre="ficha">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2.5"><B className="h-7 w-72 max-w-full" /><B className="w-96 max-w-full" /></div>
        <div className="flex gap-4"><B className="h-4 w-14" /><B className="h-4 w-14" /></div>
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
          <Tarjeta className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((i) => <div key={i} className="flex flex-col gap-2"><B className="h-3 w-36" /><B className="h-8 w-full rounded-md" /></div>)}
          </Tarjeta>
          <div className="flex items-start gap-3 rounded-lg border bg-card px-4 py-3">
            <B className="size-4 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-2"><B className="w-56" /><B className="h-3 w-full max-w-md opacity-70" /></div>
            <B className="hidden h-7 w-32 rounded-md sm:block" />
          </div>
          {[0, 1].map((s) => (
            <Tarjeta key={s} className="gap-0">
              <div className="flex justify-between pb-4"><div className="flex flex-col gap-2"><B className="h-4 w-52" /><B className="h-3 w-16 opacity-70" /></div><B className="h-5 w-12 rounded-md" /></div>
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex flex-col gap-3 border-t py-4 sm:flex-row sm:justify-between">
                  <div className="flex flex-1 items-start gap-3"><B className="size-6 shrink-0 rounded-md" /><B className={ANCHOS[(i + s) % 6]} /></div>
                  <div className="flex flex-col gap-2 sm:w-36"><B className="h-7 w-full rounded-md" /><B className="h-3 w-20 opacity-70" /></div>
                </div>
              ))}
            </Tarjeta>
          ))}
        </div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-3">
          <Tarjeta>
            <TituloTarjeta titulo="w-24" desc="w-32" />
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex flex-col gap-2"><B className="h-3 w-40" /><B className="h-1.5 w-full rounded-full" /></div>
            ))}
            <div className="flex justify-between border-t pt-4"><B className="h-3 w-28" /><B className="h-3 w-6" /></div>
          </Tarjeta>
          <B className="h-8 w-full rounded-md bg-indigo/25" />
          <B className="mx-auto h-4 w-32" />
        </div>
      </div>
    </Marco>
  );
}

/** Respaldo para cualquier ruta sin esqueleto propio. */
export function Esqueleto() {
  return (
    <Marco nombre="generico">
      <Cabecera />
      <Tabla cols={[{ f: 2, c: "texto2" }, { f: 1, c: "badge" }, { f: 1, c: "texto", movil: false }]} filas={6} />
    </Marco>
  );
}

/* ───────────── marco de la app ───────────── */

/** Pantalla completa mientras se verifica la sesión: réplica del sidebar inset y la cabecera. */
export function EsqueletoShell({ items = 5, buscador = false, children }: { items?: number; buscador?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh bg-sidebar">
      <div aria-hidden className="esqueleto esqueleto-oscuro hidden w-64 shrink-0 flex-col p-2 md:flex">
        <div className="flex items-center gap-2 p-2">
          <B className="size-8 shrink-0 rounded-md bg-qolle/40" />
          <div className="flex flex-1 flex-col gap-1.5"><B className="h-3.5 w-32 bg-white/[0.14]" /><B className="h-2.5 w-24 bg-white/[0.08]" /></div>
        </div>
        <div className="mt-4 flex flex-col gap-1 px-2">
          <B className="mb-2 h-2.5 w-20 bg-white/[0.08]" />
          {Array.from({ length: items }, (_, i) => (
            <div key={i} className={cn("flex h-8 items-center gap-2 rounded-md px-2", i === 0 && "bg-white/[0.06]")}>
              <B className="size-4 shrink-0 bg-white/[0.12]" />
              <B className={cn("h-3 bg-white/10", ["w-20", "w-16", "w-24", "w-20", "w-28", "w-16"][i % 6])} />
            </div>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2 p-2">
          <B className="size-8 shrink-0 rounded-md bg-white/[0.12]" />
          <div className="flex flex-1 flex-col gap-1.5"><B className="h-3 w-28 bg-white/[0.12]" /><B className="h-2.5 w-32 bg-white/[0.08]" /></div>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col bg-background md:m-2 md:ml-0 md:rounded-xl md:shadow-sm">
        <div aria-hidden className="esqueleto flex h-12 shrink-0 items-center gap-2 bg-sidebar px-4 md:border-b md:bg-transparent lg:px-6">
          <B className="size-4 bg-white/20 md:bg-muted" />
          <span className="mx-2 h-4 w-px bg-sidebar-border md:bg-border" />
          <B className="h-3.5 w-28 bg-white/20 md:bg-muted" />
          <div className="ml-auto flex items-center gap-2">
            {buscador && <B className="hidden h-8 w-48 rounded-md sm:block" />}
            <B className="size-4 bg-white/20 md:bg-muted" />
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
