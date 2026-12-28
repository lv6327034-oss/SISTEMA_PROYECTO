import { RoleLayout } from "@/components/role-layout";
import { EsqueletoPanel } from "@/components/esqueleto";

export default function Layout({ children }: LayoutProps<"/director">) {
  return <RoleLayout esqueleto={<EsqueletoPanel />} roles={["director"]}>{children}</RoleLayout>;
}
