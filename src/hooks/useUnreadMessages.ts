import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { queryKeys } from "@/lib/queryKeys";

/** Only the light badge stays live across routes; conversation bodies load on demand. */
export function useUnreadMessages() {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();
  const key = queryKeys.unread(userId);
  const query = useQuery({
    queryKey: key,
    enabled: !!userId,
    queryFn: async ({ signal }) => {
      if (!userId) return false;
      const { data, error } = await supabase.from("direct_messages").select("id")
        .eq("receiver_id", userId).is("read_at", null).limit(1).abortSignal(signal);
      if (error) throw error;
      return !!data?.length;
    },
  });
  useEffect(() => {
    if (!userId) return;
    const invalidate = () => { void queryClient.invalidateQueries({ queryKey: queryKeys.unread(userId) }); };
    const channel = supabase.channel(`dm_badge_${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages", filter: `receiver_id=eq.${userId}` }, invalidate)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "direct_messages", filter: `receiver_id=eq.${userId}` }, invalidate)
      .subscribe();
    const onVisible = () => { if (document.visibilityState === "visible") invalidate(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", invalidate);
    return () => {
      void supabase.removeChannel(channel);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", invalidate);
    };
  }, [userId, queryClient]);
  return query.data ?? false;
}