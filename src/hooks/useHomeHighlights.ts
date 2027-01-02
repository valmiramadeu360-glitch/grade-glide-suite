import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTenant } from "@/hooks/useTenant";
import { queryKeys } from "@/lib/queryKeys";
import { publishedNewsQuery } from "@/lib/news";

/** Small previews only: full module lists remain mounted on their own routes. */
export function useHomeHighlights(enabled = true) {
  const { user } = useAuth();
  const { profile } = useTenant();
  const universityId = profile?.university_id;
  const campusId = profile?.campus_id;
  const courseId = profile?.course_id;
  const base = {
    queryKey: ["home-highlights", ...queryKeys.scope(user?.id, universityId), campusId, courseId],
    enabled: enabled && !!user && !!universityId,
    staleTime: 60_000,
  };
  const events = useQuery({
    ...base,
    queryKey: [...base.queryKey, "events"],
    queryFn: async ({ signal }) => {
      const now = new Date().toISOString();
      let query = supabase.from("campus_events")
        .select("id,title,starts_at,ends_at")
        .eq("university_id", universityId!)
        .eq("is_active", true)
        .or(`ends_at.gte.${now},and(ends_at.is.null,starts_at.gte.${now})`);
      query = campusId ? query.or(`campus_id.is.null,campus_id.eq.${campusId}`) : query.is("campus_id", null);
      const { data, error } = await query.order("starts_at").order("id").limit(1).abortSignal(signal);
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  const scholarships = useQuery({
    ...base,
    queryKey: [...base.queryKey, "scholarships"],
    queryFn: async ({ signal }) => {
      // Deadlines close at the end of the day in Alagoas, not at midnight UTC.
      const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Maceio" });
      let query = supabase.from("scholarship_calls").select("id,title,deadline")
        .eq("university_id", universityId!).eq("is_active", true)
        .or(`deadline.is.null,deadline.gte.${today}`);
      query = campusId ? query.or(`campus_id.is.null,campus_id.eq.${campusId}`) : query.is("campus_id", null);
      const { data, error } = await query.order("deadline", { nullsFirst: false }).order("id").limit(1).abortSignal(signal);
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  const news = useQuery({
    ...base,
    queryKey: [...base.queryKey, "news"],
    queryFn: async ({ signal }) => {
      const { data, error } = await publishedNewsQuery(profile!).limit(1).abortSignal(signal);
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  return { events, scholarships, news };
}