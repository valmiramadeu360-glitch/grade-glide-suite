import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    let mounted = true;
    let authEventReceived = false;

    const initializeAuth = async () => {
      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();
        if (error) throw error;

        // Não deixa uma resposta atrasada de getSession sobrescrever um login/logout
        // mais recente recebido pelo listener global.
        if (mounted && !authEventReceived) {
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
        }
      } catch (error) {
        console.error("Auth: não foi possível recuperar a sessão inicial:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, currentSession) => {
      authEventReceived = true;
      if (event === "SIGNED_OUT") queryClient.clear();

      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      setLoading(false);

      if (event === "USER_UPDATED" && !currentSession) {
        toast({
          title: "Sessão expirada",
          description: "Entre novamente para continuar sincronizando seus dados.",
          variant: "destructive",
        });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [queryClient, toast]);

  const signOut = async () => {
    setLoading(true);
    try {
      // Encerra apenas a sessão deste dispositivo; não desconecta outros aparelhos.
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;

      toast({
        title: "Até logo!",
        description: "Sua sessão neste dispositivo foi encerrada.",
      });
    } catch (error) {
      console.error("Auth: falha ao encerrar a sessão remota/local:", error);

      // Fallback para que uma falha de rede não mantenha a conta aberta neste aparelho.
      const { error: localError } = await supabase.auth.signOut({ scope: "local" });
      if (localError) {
        console.error("Auth: não foi possível limpar a sessão local:", localError);
        toast({
          title: "Não foi possível confirmar a saída",
          description: "Verifique a conexão e tente novamente.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Sessão local encerrada",
          description: "Este dispositivo foi desconectado. A sessão no servidor pode exigir conexão para ser revogada.",
        });
      }
    } finally {
      queryClient.clear();
      setSession(null);
      setUser(null);
      setLoading(false);
      window.location.replace("/auth");
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
};
