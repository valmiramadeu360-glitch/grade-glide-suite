import { ReactNode, useEffect, useState, lazy, Suspense } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, MessageSquare, User } from "lucide-react";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { useTenant } from "@/hooks/useTenant";
import { useTheme } from "@/hooks/useTheme";
import { useSemester } from "@/hooks/useSemester";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BottomNavigation } from "@/components/BottomNavigation";
import { AppDrawer } from "@/components/AppDrawer";
const EduAssistant = lazy(() => import("@/components/EduAssistant").then(module => ({ default: module.EduAssistant })));
import { NotificationsBell } from "@/components/NotificationsBell";
import { cn } from "@/lib/utils";
import { PageContainer, getPageLayout } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { ConversationLayoutContext } from "@/components/layout/ConversationLayout";
import { getRouteTitle } from "@/lib/navigation";
import { AreaNavigation } from "@/components/layout/AreaNavigation";

/**
 * Estrutura fixa do app (montada uma única vez, sem recarregar a cada navegação):
 *  - cabeçalho com menu lateral, mensagens, notificações e perfil
 *  - 5 abas: barra inferior (celular/tablet) ou coluna lateral (computador)
 *  - Edu, a assistente flutuante
 */
export function AppLayout({ children }: { children: ReactNode }) {
  const { mode, primaryColor } = useTheme();
  const { currentLabel } = useSemester();
  const { profile, university } = useTenant();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [conversationOpen, setConversationOpen] = useState(false);
  const immersiveChat = location.pathname === "/messages" && conversationOpen;
  const hasUnreadMessages = useUnreadMessages();

  // Cor da barra de status do navegador/PWA acompanha o tema.
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "dark" ? "#121318" : "#F4F5F7");
  }, [mode, primaryColor]);

  const subtitle = [university?.acronym, currentLabel].filter(Boolean).join(" • ");

  // Cada página começa numa posição previsível, sem recarregar a estrutura do app.
  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.title = `${getRouteTitle(location.pathname)} · EduConect`;
  }, [location.pathname]);

  return (
    <div className="relative min-h-[100dvh] bg-background text-foreground selection:bg-primary/20">
      {!immersiveChat && <BottomNavigation />}

      <div className={cn("flex min-h-[100dvh] min-w-0 flex-col", !immersiveChat && "app-frame")}>
        {!immersiveChat && <header className="app-header sticky top-[env(safe-area-inset-top,0px)] z-30 flex items-center border-b border-border/30 bg-background/70 backdrop-blur-2xl">
          <div className="app-header-inner flex min-w-0 items-center justify-between gap-1">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <Button variant="ghost"
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Abrir menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-muted/40 transition-all hover:bg-primary/10 hover:text-primary active:scale-90"
              >
                <Menu className="h-5 w-5" />
              </Button>

              <Button variant="ghost"
                type="button"
                onClick={() => navigate("/connect")}
                className="h-auto min-w-0 flex-col items-start gap-0 p-0 text-left hover:bg-transparent"
                aria-label="Ir para o Feed"
              >
                <span className="text-base font-extrabold leading-none tracking-tight text-primary">EduConect</span>
                {subtitle && (
                  <span className="mt-1 block w-full max-w-32 truncate text-caption font-semibold leading-none text-muted-foreground sm:max-w-none">
                    {subtitle}
                  </span>
                )}
              </Button>
            </div>

            <div className="flex items-center gap-0.5 sm:gap-1">
              <Button variant="ghost"
                type="button"
                onClick={() => navigate("/messages")}
                aria-label={hasUnreadMessages ? "Mensagens (há novas)" : "Mensagens"}
                className={cn(
                  "relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all active:scale-95",
                  location.pathname === "/messages" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50",
                )}
              >
                <MessageSquare className="h-5 w-5" />
                {hasUnreadMessages && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-background" />}
              </Button>

              <NotificationsBell />

              <Button variant="ghost"
                type="button"
                onClick={() => navigate("/profile")}
                aria-label="Meu perfil"
                className="ml-1 h-10 w-10 overflow-hidden rounded-full border-2 border-border/50 shadow-sm transition-all hover:border-primary/50 active:scale-95"
              >
                <Avatar className="h-full w-full bg-card">
                  <AvatarImage src={profile?.avatar_url ?? undefined} className="object-cover" />
                  <AvatarFallback className="bg-primary/10 text-primary"><User className="h-5 w-5" /></AvatarFallback>
                </Avatar>
              </Button>
            </div>
          </div>
        </header>}

        <main className="min-w-0 flex-1">
          <ConversationLayoutContext.Provider value={setConversationOpen}>
          <PageContainer variant={getPageLayout(location.pathname)} className={immersiveChat ? "conversation-page" : undefined}>
            {!immersiveChat && location.pathname !== "/campus/map" && <AreaNavigation />}
            {children}
          </PageContainer>
          </ConversationLayoutContext.Provider>
        </main>
      </div>

      <AppDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
      {!immersiveChat && <Suspense fallback={null}><EduAssistant /></Suspense>}
    </div>
  );
}
