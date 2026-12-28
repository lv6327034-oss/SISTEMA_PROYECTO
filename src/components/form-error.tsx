import { CircleAlert } from "lucide-react";

export function FormError({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" />
      {mensaje}
    </p>
  );
}
