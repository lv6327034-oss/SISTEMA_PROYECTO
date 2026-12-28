import { Suspense } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata = { title: "Ingresar" };

async function FormConNext({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : undefined} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-display">Bienvenido de nuevo</CardTitle>
          <CardDescription>Ingresa con el correo que registraste en tu escuela</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <Suspense fallback={<LoginForm />}>
            <FormConNext searchParams={searchParams} />
          </Suspense>
          <p className="text-sm">
            ¿No tienes cuenta?{" "}
            <Link href="/registro" className="font-semibold text-indigo underline decoration-indigo/30 underline-offset-4 hover:decoration-indigo">Regístrate</Link>
          </p>
        </CardContent>
      </Card>
      <p className="px-2 text-xs text-balance text-muted-foreground">
        Plataforma de titulación de las Escuelas de Educación Superior de Ayacucho. El personal administrativo recibe su acceso de Secretaría Académica.
      </p>
    </div>
  );
}
