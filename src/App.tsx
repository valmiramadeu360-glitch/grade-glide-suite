import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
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
const Opportunities = lazy(() => import("./pages/Opportunities"));
const News = lazy(() => import("./pages/News"));
const NewsroomView = lazy(() => import("./pages/NewsroomView"));
const ListingDetail = lazy(() => import("./pages/marketplace/ListingDetail"));
const ShopPage = lazy(() => import("./pages/marketplace/ShopPage"));
const MyShop = lazy(() => import("./pages/marketplace/MyShop"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminInstitutions = lazy(() => import("./pages/AdminInstitutions"));
const Assistant = lazy(() => import("./pages/Assistant"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Legal = lazy(() => import("./pages/Legal"));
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
function ProtectedRoute() {
  const { user, loading } = useAuth();
  const userId = user?.id;
  const { loading: tenantLoading, needsOnboarding } = useTenant();
  const { toast } = useToast();
  const [isBanned, setIsBanned] = useState<boolean | null>(null);
  const [checkingBan, setCheckingBan] = useState(true);
  const [banCheckError, setBanCheckError] = useState(false);
  const [banCheckRetry, setBanCheckRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setCheckingBan(true);
    setBanCheckError(false);
    setIsBanned(null);

    async function checkUserStatus() {
      if (!userId) {
        if (active) {
          setIsBanned(false);
          setCheckingBan(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("is_banned")
          .eq("user_id", userId)
          .maybeSingle();

        if (error) throw error;
        if (!active) return;

        if (data?.is_banned) {
          setIsBanned(true);
          await supabase.auth.signOut({ scope: "local" });
          toast({
            title: "Acesso negado",
            description: "Esta conta está suspensa. Entre em contato com o suporte se acredita que houve um engano.",
            variant: "destructive",
          });
        } else {
          setIsBanned(false);
        }
      } catch (err) {
        if (!active) return;
        console.error("Erro ao verificar status do usuário:", err);
        setBanCheckError(true);
      } finally {
        if (active) setCheckingBan(false);
      }
    }

    void checkUserStatus();
    return () => { active = false; };
  }, [userId, toast, banCheckRetry]);

  if (loading || checkingBan || tenantLoading) return <FullScreenLoader />;

  if (banCheckError) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="font-semibold">Não foi possível validar a segurança da sua conta.</p>
        <p className="text-sm text-muted-foreground">Verifique sua conexão e tente novamente. O acesso permanece bloqueado até a validação.</p>
        <button type="button" onClick={() => setBanCheckRetry(value => value + 1)} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!user || isBanned) return <Navigate to="/auth" replace />;

  if (needsOnboarding) return <Navigate to="/onboarding" replace />;

  return <AppLayout><Suspense fallback={<div className="flex justify-center py-16" role="status" aria-label="Carregando página"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /></div>}><Outlet /></Suspense></AppLayout>;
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
function AdminRoute() {
  const { user, loading } = useAuth();
  const userId = user?.id;
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    setIsAdmin(null);

    async function verifyAdmin() {
      if (loading) return;
      if (!userId) {
        setIsAdmin(false);
        return;
      }

      try {
        const { data, error } = await supabase.rpc("is_admin");
        if (error) throw error;
        if (active) setIsAdmin(Boolean(data));
      } catch {
        if (active) setIsAdmin(false);
      }
    }

    void verifyAdmin();
    return () => { active = false; };
  }, [userId, loading]);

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

  return <Outlet />;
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
                  <Route path="/legal" element={<Legal />} />
                  <Route path="/onboarding" element={<OnboardingRoute />} />

                  {/* Uma única estrutura protegida preserva menus e cache entre as telas. */}
                  <Route element={<ProtectedRoute />}>
                    {/* As 5 abas do EduConect */}
                    <Route path="/" element={<Connect />} />
                    <Route path="/connect" element={<Connect />} />
                    <Route path="/communities" element={<Communities />} />
                    <Route path="/community/:id" element={<Community />} />
                    <Route path="/news" element={<News />} />
                    <Route path="/newsroom/:id" element={<NewsroomView />} />
                    <Route path="/messages" element={<Messages />} />

                    <Route path="/shop/:id" element={<ShopPage />} />
                    <Route path="/listing/:id" element={<ListingDetail />} />

                    {/* Marketplace */}
                    <Route path="/opportunities" element={<Opportunities />} />
                    <Route path="/marketplace" element={<Marketplace />} />
                    <Route path="/marketplace/item/:id" element={<ListingDetail />} />
                    <Route path="/marketplace/loja/:id" element={<ShopPage />} />
                    <Route path="/marketplace/minha-loja" element={<MyShop />} />
                    <Route path="/my-shop" element={<Navigate to="/marketplace/minha-loja" replace />} />

                    {/* Utilitários do campus */}
                    <Route path="/campus" element={<Campus />} />
                    <Route path="/campus/ru" element={<Ru />} />
                    <Route path="/campus/map" element={<CampusMap />} />
                    <Route path="/campus/library" element={<CampusLibrary />} />
                    <Route path="/campus/transport" element={<CampusTransport />} />
                    <Route path="/campus/scholarships" element={<CampusScholarships />} />
                    <Route path="/campus/scholarships/:id" element={<ScholarshipDetail />} />
                    <Route path="/campus/events" element={<CampusResources />} />
                    <Route path="/campus/events/:id" element={<CampusResources />} />
                    <Route path="/campus/directory/:kind" element={<CampusResources mode="directory" />} />
                    <Route path="/campus/directory/:kind/:id" element={<CampusResources mode="directory" />} />

                    {/* Área acadêmica (menu lateral) */}
                    <Route path="/academico" element={<Dashboard />} />
                    <Route path="/disciplines" element={<Disciplines />} />
                    <Route path="/disciplines/:id" element={<DisciplineDetail />} />
                    <Route path="/extra-courses" element={<Navigate to="/disciplines?tab=extra" replace />} />
                    <Route path="/reminders" element={<Reminders />} />
                    <Route path="/assistant" element={<Assistant />} />

                    {/* Conta */}
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/profile/:id" element={<Profile />} />
                    <Route path="/feedback" element={<Feedback />} />

                    {/* Rotas protegidas administrativas */}
                    <Route element={<AdminRoute />}>
                      <Route path="/admin" element={<AdminDashboard />} />
                      <Route path="/admin/institutions" element={<AdminInstitutions />} />
                    </Route>
                  </Route>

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
