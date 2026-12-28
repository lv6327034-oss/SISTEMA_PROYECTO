import { RoleLayout } from "@/components/role-layout";
import { EsqueletoTramite } from "@/components/esqueleto";

export default function Layout({ children }: LayoutProps<"/estudiante">) {
  return <RoleLayout esqueleto={<EsqueletoTramite />} roles={["estudiante"]}>{children}</RoleLayout>;
}
