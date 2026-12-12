import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { queryKeys } from '@/lib/queryKeys';

/** Browsing a campus never changes the student's academic affiliation. */
export function useCampusSelection() {
  const { user } = useAuth();
  const { profile } = useTenant();
  const storageKey = `campus-browse:${user?.id ?? ''}:${profile?.university_id ?? ''}`;
  const [choice, setChoice] = useState<{ key: string; id: string } | null>(null);
  const query = useQuery({
    queryKey: ['campus-options', ...queryKeys.scope(user?.id, profile?.university_id)],
    enabled: !!user && !!profile?.university_id,
    queryFn: async () => {
      const { data, error } = await supabase.from('campuses').select('id,name').eq('university_id', profile?.university_id ?? '').order('name');
      if (error) throw error;
      return data ?? [];
    },
  });
  let saved: string | null = null;
  try { saved = sessionStorage.getItem(storageKey); } catch { /* Storage can be unavailable. */ }
  const requested = choice?.key === storageKey ? choice.id : saved ?? profile?.campus_id;
  const campusId = query.data?.find(c => c.id === requested)?.id ?? query.data?.find(c => c.id === profile?.campus_id)?.id ?? null;
  function selectCampus(id: string) {
    if (!query.data?.some(c => c.id === id)) return;
    setChoice({ key: storageKey, id });
    try { sessionStorage.setItem(storageKey, id); } catch { /* In-memory selection still works. */ }
  }
  return { campusId, campuses: query.data ?? [], selectCampus, loading: query.isPending, error: query.isError, retry: query.refetch };
}
