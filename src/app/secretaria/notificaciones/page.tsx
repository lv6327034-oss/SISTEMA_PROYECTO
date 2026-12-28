import { requireRol } from "@/lib/auth";
import { ListaNotificaciones } from "@/components/lista-notificaciones";

export const metadata = { title: "Notificaciones" };

export default async function Page({ searchParams }: PageProps<"/secretaria/notificaciones">) {
  const perfil = await requireRol("secretaria", "director");
  const { f } = await searchParams;
  return <ListaNotificaciones usuarioId={perfil.id} filtro={typeof f === "string" ? f : undefined} />;
}
