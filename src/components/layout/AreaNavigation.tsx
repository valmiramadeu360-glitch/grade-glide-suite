import { Link, useLocation } from "react-router-dom";
import { AREA_LINKS, getMainTab, MAIN_AREAS, isAreaLinkActive } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/** Apenas atalhos: somente a página aberta monta e consulta seus dados. */
export function AreaNavigation() {
  const { pathname, search } = useLocation();
  const area = getMainTab(pathname);
  if (!area) return null;
  const name = MAIN_AREAS.find(item => item.id === area)!.label;
  return (
    <nav aria-label={`Seções de ${name}`} className="mb-4 flex gap-2 overflow-x-auto pb-1">
      {AREA_LINKS[area].map(link => {
        const active = isAreaLinkActive(pathname, search, link.to);
        return (
          <Link key={link.to} to={link.to} aria-current={active ? "page" : undefined}
            className={cn("inline-flex min-h-11 shrink-0 items-center rounded-xl border px-4 text-sm font-semibold transition-colors",
              active ? "border-primary/20 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground")}
          >{link.label}</Link>
        );
      })}
    </nav>
  );
}