import { useNavigate, useLocation } from "react-router-dom";
import { Home, ShoppingBag, Newspaper, LayoutGrid, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getMainTab } from "@/lib/navigation";

/** Altura da barra inferior (px) — usada pela Edu para não flutuar por cima dela. */
export const BOTTOM_NAV_HEIGHT = 64;

type TabId = "feed" | "market" | "news" | "utilities" | "communities";

const TABS: { id: TabId; label: string; icon: LucideIcon; to: string }[] = [
  { id: "feed", label: "Feed", icon: Home, to: "/connect" },
  { id: "market", label: "Mercado", icon: ShoppingBag, to: "/marketplace" },
  { id: "news", label: "Notícias", icon: Newspaper, to: "/news" },
  { id: "utilities", label: "Utilitários", icon: LayoutGrid, to: "/campus" },
  { id: "communities", label: "Comunidades", icon: Users, to: "/communities" },
];

/** Descobre qual das 5 abas está ativa, inclusive nas páginas internas. */
function useActiveTab(): TabId | null {
  const { pathname } = useLocation();
  return getMainTab(pathname);
}

export function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const active = useActiveTab();

  return (
    <>
      {/* Celular e tablet: barra inferior. No tablet vira uma cápsula centralizada. */}
      <nav
        aria-label="Navegação principal"
        className="pointer-events-none fixed inset-x-0 bottom-2 z-40 lg:hidden"
      >
        <div
          className={cn(
            "pointer-events-auto mx-2 rounded-[24px] border border-border/70 bg-card/95 shadow-[0_12px_40px_-12px_hsl(var(--foreground)/0.22)] backdrop-blur-2xl",
            "md:mx-auto md:max-w-xl md:rounded-[28px]",
            "pb-[env(safe-area-inset-bottom,0px)]",
          )}
        >
          <ul className="grid h-[68px] grid-cols-5 px-1">
            {TABS.map(({ id, label, icon: Icon, to }) => {
              const isActive = active === id;
              return (
                <li key={id} className="flex">
                  <button
                    type="button"
                    onClick={() => {
                      if (isActive && location.pathname === to) {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      } else {
                        navigate(to);
                      }
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className="group flex w-full flex-col items-center justify-center gap-0.5 rounded-2xl active:scale-95"
                  >
                    <span
                      className={cn(
                        "flex h-9 w-12 items-center justify-center rounded-2xl transition-all duration-200",
                        isActive ? "bg-primary text-primary-foreground shadow-[0_3px_10px_hsl(var(--primary)/0.28)]" : "text-muted-foreground group-hover:bg-muted/70 group-hover:text-foreground",
                      )}
                    >
                      <Icon className={cn("h-[22px] w-[22px]", isActive && "stroke-[2.4]")} />
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-bold leading-none tracking-tight",
                        isActive ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Computador: coluna lateral fixa com as mesmas 5 abas. */}
      <nav
        aria-label="Navegação principal"
        className="fixed inset-y-0 left-0 z-40 hidden w-20 flex-col items-center gap-2 border-r border-border/60 bg-card/85 pt-24 shadow-sm backdrop-blur-2xl lg:flex"
      >
        {TABS.map(({ id, label, icon: Icon, to }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(to)}
              aria-current={isActive ? "page" : undefined}
              title={label}
              className={cn(
                "flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-2xl transition-colors",
                isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "stroke-[2.4]")} />
              <span className="text-[10px] font-semibold leading-none">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
