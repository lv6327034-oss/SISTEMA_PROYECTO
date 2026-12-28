import Link from "next/link";
import { Marca } from "@/components/marca";
import { Pallay } from "@/components/pallay";

const ETAPAS = [
  "Solicitud de titulación",
  "Verificación de requisitos",
  "Revisión documental",
  "Evaluación / sustentación",
  "Aprobación institucional",
  "Emisión del título",
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <aside className="flex flex-col gap-8 bg-indigo px-6 pt-6 pb-8 text-sidebar-foreground lg:w-[44%] lg:justify-between lg:px-12 lg:py-12">
        <Link href="/" className="flex items-center gap-2.5 font-semibold text-white">
          <Marca />
          <span className="font-display">Titulación Virtual</span>
        </Link>
        <div className="flex max-w-md flex-col gap-4">
          <h2 className="text-3xl font-bold text-white font-display lg:text-[2.6rem] lg:leading-[1.05]">Tu titulación, etapa por etapa.</h2>
          <p className="text-[15px] leading-relaxed">
            Un solo expediente que ves tú, Secretaría y Dirección: qué te falta, qué está en revisión y cuándo avanzas.
          </p>
        </div>
        <div className="max-w-md">
          <Pallay etapas={ETAPAS.map((nombre, i) => ({ nombre, estado: i < 2 ? "completada" : i === 2 ? "en_curso" : "pendiente" }))} />
          <p className="mt-3 text-xs text-sidebar-foreground/70">Así se ve el avance de un expediente: cada etapa cumplida se teje en la banda.</p>
        </div>
      </aside>
      <main className="flex flex-1 items-center justify-center bg-background px-4 py-10 sm:px-8">
        {children}
      </main>
    </div>
  );
}
