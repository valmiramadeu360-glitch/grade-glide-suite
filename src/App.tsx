import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { TenantProvider, useTenant } from "@/hooks/useTenant";
import { ThemeProvider } from "@/hooks/useTheme";
import { SemesterProvider } from "@/hooks/useSemester";
import { AppLayout } from "@/components/AppLayout";
import { lazy, Suspense, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Importação das Páginas
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Disciplines = lazy(() => import("./pages/Disciplines"));
const DisciplineDetail = lazy(() => import("./pages/DisciplineDetail"));
const Reminders = lazy(() => import("./pages/Reminders"));
const Settings = lazy(() => import("./pages/Settings"));
const Profile = lazy(() => import("./pages/Profile"));
const Feedback = lazy(() => import("./pages/Feedback"));
const Connect = lazy(() => import("./pages/Connect"));
const Messages = lazy(() => import("./pages/Messages"));
const Campus = lazy(() => import("./pages/Campus"));
const Ru = lazy(() => import("./pages/Ru"));
const CampusMap = lazy(() => import("@/components/Campus/CampusMap").then(module => ({ default: module.CampusMap })));
const CampusLibrary = lazy(() => import("./pages/campus/Library"));
const CampusTransport = lazy(() => import("./pages/campus/Transport"));
const CampusResources = lazy(() => import("./pages/campus/Resources"));
const ScholarshipDetail = lazy(() => import("./pages/campus/ScholarshipDetail"));
const CampusScholarships = lazy(() => import("./pages/campus/Scholarships"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Marketplace = lazy(() => import("./pages/marketplace/Marketplace"));
const News = lazy(() => import("./pages/News"));
const NewsroomView = lazy(() => import("./pages/NewsroomView"));
const ListingDetail = lazy(() => import("./pages/marketplace/ListingDetail"));
const ShopPage = lazy(() => import("./pages/marketplace/ShopPage"));
const MyShop = lazy(() => import("./pages/marketplace/MyShop"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminInstitutions = lazy(() => import("./pages/AdminInstitutions"));
const Assistant = lazy(() => import("./pages/Assistant"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Community = lazy(() => import("./pages/Community"));
const Communities = lazy(() => import("./pages/Communities"));
const UniversityOnboarding = lazy(() => import("./pages/UniversityOnboarding").then(module => ({ default: module.UniversityOnboarding })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

/** Tela de carregamento padrão do app. */
function FullScreenLoader({ label }: { label?: string }) {
  return (
    <div className="flex h-[100dvh] w-full items-center justify-center bg-background transition-colors duration-500">
      <div className="flex flex-col items-center gap-6 animate-in fade-in duration-700">
        <div className="relative flex items-center justify-center">
          <div className="animate-spin h-14 w-14 border-[3px] border-primary/20 border-t-primary rounded-full shadow-inner" />
          <div className="absolute h-6 w-6 bg-primary/10 rounded-full animate-pulse" />
        </div>
        <div className="text-center space-y-2">
          <p className="text-[11px] font-black uppercase tracking-[0.4em] text-primary leading-none">EduConect</p>
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground/60 italic">
            {label ?? "Sincronizando segurança..."}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Filtro de Segurança Avançado: impede acesso de deslogados, de usuários BANIDOS
 * e de quem ainda não escolheu a universidade (onboarding).
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { loading: tenantLoading, needsOnboarding } = useTenant();
  const { toast } = useToast();
  const [isBanned, setIsBanned] = useState<boolean | null>(null);
  const [checkingBan, setCheckingBan] = useState(true);

  useEffect(() => {
    async function checkUserStatus() {
      if (!user) {
        setCheckingBan(false);
        return;
      }

      try {
        const { data } = await supabase
          .from("profiles")
          .select("is_banned")
          .eq("user_id", user.id)
          .maybeSingle();

        if (data?.is_banned) {
          setIsBanned(true);
          await supabase.auth.signOut();
          toast({
            title: "Acesso Negado 🚫",
            description: "Esta conta foi suspensa por violar as diretrizes da comunidade.",
            variant: "destructive",
          });
        } else {
          setIsBanned(false);
        }
      } catch (err) {
        console.error("Erro ao verificar status do usuário:", err);
        setIsBanned(false);
      } finally {
        setCheckingBan(false);
      }
    }

    checkUserStatus();
  }, [user, toast]);

  if (loading || checkingBan || tenantLoading) return <FullScreenLoader />;

  if (!user || isBanned) return <Navigate to="/auth" replace />;

  if (needsOnboarding) return <Navigate to="/onboarding" replace />;

  return <AppLayout><Suspense fallback={<div className="flex justify-center py-16" role="status" aria-label="Carregando página"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /></div>}>{children}</Suspense></AppLayout>;
}

/**
 * Rota do onboarding: tela cheia, sem cabeçalho nem abas.
 * Quem já escolheu a universidade é devolvido para o feed.
 */
function OnboardingRoute() {
  const { user, loading } = useAuth();
  const { loading: tenantLoading, needsOnboarding } = useTenant();

  if (loading || tenantLoading) return <FullScreenLoader label="Preparando seu cadastro..." />;
  if (!user) return <Navigate to="/auth" replace />;
  if (!needsOnboarding) return <Navigate to="/" replace />;

  return <UniversityOnboarding />;
}

/**
 * Filtro exclusivo para rotas de Administrador
 */
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    async function verifyAdmin() {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      try {
        const { data } = await supabase.rpc("is_admin");
        setIsAdmin(!!data);
      } catch {
        setIsAdmin(false);
      }
    }

    if (!loading) {
      verifyAdmin();
    }
  }, [user, loading]);

  if (loading || isAdmin === null) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-background">
        <div className="animate-spin h-10 w-10 border-[3px] border-primary/20 border-t-primary rounded-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <ProtectedRoute>{children}</ProtectedRoute>;
}

/**
 * Filtro de Segurança: Impede acesso de logados na tela de Login
 */
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <BrowserRouter>
          <AuthProvider>
            <TenantProvider>
              <SemesterProvider>
                <Suspense fallback={<FullScreenLoader label="Carregando..." />}>
                <Routes>
                  {/* Rotas de Acesso */}
                  <Route path="/auth" element={<PublicRoute><Auth /></PublicRoute>} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/onboarding" element={<OnboardingRoute />} />

                  {/* As 5 abas do EduConect */}
                  <Route path="/" element={<ProtectedRoute><Connect /></ProtectedRoute>} />
                  <Route path="/connect" element={<ProtectedRoute><Connect /></ProtectedRoute>} />
                  <Route path="/communities" element={<ProtectedRoute><Communities /></ProtectedRoute>} />
                  <Route path="/community/:id" element={<ProtectedRoute><Community /></ProtectedRoute>} />
                  <Route path="/news" element={<ProtectedRoute><News /></ProtectedRoute>} />
                  <Route path="/newsroom/:id" element={<ProtectedRoute><NewsroomView /></ProtectedRoute>} />
                  <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />

                  <Route path="/shop/:id" element={<ProtectedRoute><ShopPage /></ProtectedRoute>} />
                  <Route path="/listing/:id" element={<ProtectedRoute><ListingDetail /></ProtectedRoute>} />

                  {/* Marketplace */}
                  <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
                  <Route path="/marketplace/item/:id" element={<ProtectedRoute><ListingDetail /></ProtectedRoute>} />
                  <Route path="/marketplace/loja/:id" element={<ProtectedRoute><ShopPage /></ProtectedRoute>} />
                  <Route path="/marketplace/minha-loja" element={<ProtectedRoute><MyShop /></ProtectedRoute>} />
                  <Route path="/my-shop" element={<Navigate to="/marketplace/minha-loja" replace />} />

                  {/* Utilitários do campus */}
                  <Route path="/campus" element={<ProtectedRoute><Campus /></ProtectedRoute>} />
                  <Route path="/campus/ru" element={<ProtectedRoute><Ru /></ProtectedRoute>} />
                  <Route path="/campus/map" element={<ProtectedRoute><CampusMap /></ProtectedRoute>} />
                  <Route path="/campus/library" element={<ProtectedRoute><CampusLibrary /></ProtectedRoute>} />
                  <Route path="/campus/transport" element={<ProtectedRoute><CampusTransport /></ProtectedRoute>} />
                  <Route path="/campus/scholarships" element={<ProtectedRoute><CampusScholarships /></ProtectedRoute>} />
                  <Route path="/campus/scholarships/:id" element={<ProtectedRoute><ScholarshipDetail /></ProtectedRoute>} />
                  <Route path="/campus/events" element={<ProtectedRoute><CampusResources /></ProtectedRoute>} />
                  <Route path="/campus/events/:id" element={<ProtectedRoute><CampusResources /></ProtectedRoute>} />
                  <Route path="/campus/directory/:kind" element={<ProtectedRoute><CampusResources mode="directory" /></ProtectedRoute>} />
                  <Route path="/campus/directory/:kind/:id" element={<ProtectedRoute><CampusResources mode="directory" /></ProtectedRoute>} />

                  {/* Área acadêmica (menu lateral) */}
                  <Route path="/academico" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                  <Route path="/disciplines" element={<ProtectedRoute><Disciplines /></ProtectedRoute>} />
                  <Route path="/disciplines/:id" element={<ProtectedRoute><DisciplineDetail /></ProtectedRoute>} />
                  <Route path="/extra-courses" element={<Navigate to="/disciplines?tab=extra" replace />} />
                  <Route path="/reminders" element={<ProtectedRoute><Reminders /></ProtectedRoute>} />
                  <Route path="/assistant" element={<ProtectedRoute><Assistant /></ProtectedRoute>} />

                  {/* Conta */}
                  <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  <Route path="/profile/:id" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />

                  {/* Rota Protegida Administrativa */}
                  <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                  <Route path="/admin/institutions" element={<AdminRoute><AdminInstitutions /></AdminRoute>} />

                  {/* Fallback de Erro */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
                </Suspense>

                <Toaster />
                <Sonner
                  position="top-center"
                  closeButton
                  richColors
                  expand={false}
                  theme="system"
                  className="font-bold"
                />
              </SemesterProvider>
            </TenantProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
