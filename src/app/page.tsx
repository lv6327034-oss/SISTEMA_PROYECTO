import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getPerfil, INICIO_POR_ROL } from "@/lib/auth";
import { Cargando } from "@/components/role-layout";

async function Redireccion() {
  await connection();
  const perfil = await getPerfil();
  redirect(perfil ? INICIO_POR_ROL[perfil.rol] : "/login");
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={<Cargando pantallaCompleta />}>
      <Redireccion />
    </Suspense>
  );
}
