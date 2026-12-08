import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTenant } from "@/hooks/useTenant";
import { queryKeys } from "@/lib/queryKeys";

export interface Community {
  id: string;
  type: "university" | "campus" | "course" | "period" | "class" | "discipline" | "academic_unit";
  name: string;
  description: string | null;
  member_count: number;
}

export function useCommunities(enabled = true) {
  const { user } = useAuth();
  const { university } = useTenant();
  const queryClient = useQueryClient();
  const key = ["communities", ...queryKeys.scope(user?.id, university?.id)];
  const query = useQuery({
    queryKey: key,
    enabled: enabled && !!user && !!university,
    queryFn: async ({ signal }): Promise<Community[]> => {
    if (!user) return [];
    const { data, error } = await supabase
      .from("community_members")
      .select("community:communities(id,type,name,description,member_count)")
      .eq("user_id", user.id).abortSignal(signal);
    if (error) throw error;

    const list = (data ?? [])
      .map((r: any) => r.community)
      .filter(Boolean)
      .sort((a: any, b: any) => {
        const order = { university: 0, campus: 1, course: 2, period: 3 } as any;
        return order[a.type] - order[b.type];
      });

    return list;
    },
  });
  return { communities: query.data ?? [], loading: query.isLoading, error: query.error,
    reload: () => queryClient.invalidateQueries({ queryKey: key }) };
}