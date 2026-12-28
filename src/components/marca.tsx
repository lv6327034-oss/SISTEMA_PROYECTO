import { cn } from "@/lib/utils";

/** Marca de Titulación Virtual: un rombo de pallay tejido en q'olle, cochinilla e índigo. */
export function Marca({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="6" fill="#e2a42b" />
      <path d="M16 4 28 16 16 28 4 16Z" fill="#9b1b30" />
      <path d="M16 9.5 22.5 16 16 22.5 9.5 16Z" fill="#e2a42b" />
      <path d="M16 13 19 16 16 19 13 16Z" fill="#1e2a57" />
    </svg>
  );
}
