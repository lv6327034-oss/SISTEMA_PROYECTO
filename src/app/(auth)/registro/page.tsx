import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Cargando } from "@/components/role-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RegistroForm } from "./registro-form";

export const metadata = { title: "Registro" };

async function FormConEscuelas() {
  const supabase = await createClient();
  const { data: escuelas } = await supabase.from("escuelas").select("id, nombre, siglas").order("nombre");
  return <RegistroForm escuelas={escuelas ?? []} />;
}

export default function RegistroPage() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-display">Crea tu cuenta de egresado</CardTitle>
          <CardDescription>Con ella inicias y sigues tu trámite de titulación en línea</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <Suspense fallback={<Cargando />}>
            <FormConEscuelas />
          </Suspense>
          <p className="text-sm">
            ¿Ya tienes cuenta? <Link href="/login" className="font-semibold text-indigo underline decoration-indigo/30 underline-offset-4 hover:decoration-indigo">Ingresa</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
