import { RoleLayout } from "@/components/role-layout";
import { EsqueletoExpedientes } from "@/components/esqueleto";

export default function Layout({ children }: LayoutProps<"/secretaria">) {
  return <RoleLayout esqueleto={<EsqueletoExpedientes />} roles={["secretaria", "director"]}>{children}</RoleLayout>;
}
