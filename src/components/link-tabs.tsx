import Link from "next/link";
import { cn } from "@/lib/utils";

export type LinkTab = { href: string; label: string; activo: boolean; contador?: number };

/** Pestañas controladas por URL: subrayado índigo bajo la activa, contador tabular. */
export function LinkTabs({ tabs, label, className }: { tabs: LinkTab[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={cn("flex max-w-full flex-wrap items-end gap-x-1 border-b sm:flex-nowrap sm:overflow-x-auto", className)}>
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.activo ? "page" : undefined}
          className={cn(
            "-mb-px inline-flex h-10 items-center gap-2 border-b-2 px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
            t.activo ? "border-indigo text-foreground" : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
          )}
        >
          {t.label}
          {t.contador !== undefined && t.contador > 0 && (
            <span className={cn("rounded-[4px] px-1.5 text-xs leading-5 tabular-nums", t.activo ? "bg-indigo text-primary-foreground" : "bg-muted text-muted-foreground")}>
              {t.contador}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
