import { LinkTabs } from "@/components/link-tabs";

export function InvestigacionNav({ activo }: { activo: "mediciones" | "resultados" }) {
  return (
    <LinkTabs
      label="Investigación"
      tabs={[
        { href: "/investigacion", label: "Mediciones", activo: activo === "mediciones" },
        { href: "/investigacion/resultados", label: "Resultados", activo: activo === "resultados" },
      ]}
    />
  );
}
