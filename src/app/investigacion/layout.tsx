import { RoleLayout } from "@/components/role-layout";
import { EsqueletoInvestigacion } from "@/components/esqueleto";

export default function Layout({ children }: LayoutProps<"/investigacion">) {
  return <RoleLayout esqueleto={<EsqueletoInvestigacion />} roles={["secretaria", "director"]}>{children}</RoleLayout>;
}
