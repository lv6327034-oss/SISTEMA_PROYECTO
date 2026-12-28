import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IniciarExpedienteForm } from "./iniciar-expediente-form";

export function SinExpediente() {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Aún no inicias tu trámite</CardTitle>
        <CardDescription>
          Al iniciar se crea tu expediente con la lista de requisitos de tu escuela. Podrás subir tus documentos y seguir cada etapa en línea.
        </CardDescription>
      </CardHeader>
      <CardContent><IniciarExpedienteForm /></CardContent>
    </Card>
  );
}
