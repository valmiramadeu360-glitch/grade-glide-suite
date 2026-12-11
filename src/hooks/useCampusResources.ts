import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { queryKeys } from '@/lib/queryKeys';
import type { DirectoryKind } from '@/lib/campusResources';
export function useCampusResources(kind: 'event' | DirectoryKind, manage = false, page = 0, id?: string, campusId?: string | null) {
  const { user } = useAuth(); const { profile } = useTenant();
  const universityId = profile?.university_id;
  return useQuery({
    queryKey: ['campus-resources', ...queryKeys.scope(user?.id, universityId), kind, manage, page, id, campusId],
    enabled: !!user && !!universityId,
    queryFn: async () => {
      if (kind === 'event') {
        let q = supabase.from('campus_events').select('*').order('starts_at', { ascending: !manage });
        if (!manage) q = q.eq('university_id', universityId ?? '').eq('is_active', true);
        if (campusId) q = q.or(`campus_id.is.null,campus_id.eq.${campusId}`);
        if (id) q = q.eq('id', id);
        const { data, error } = await q.range(page * 25, page * 25 + 25);
        if (error) throw error;
        return data ?? [];
      }
      let q = supabase.from('campus_directory_entries').select('*').eq('kind',kind).order('title');
      if (!manage) q = q.eq('university_id',universityId ?? '').eq('is_active',true);
      if (campusId) q = q.or(`campus_id.is.null,campus_id.eq.${campusId}`);
      if (id) q = q.eq('id',id);
      const { data, error } = await q.range(page * 25, page * 25 + 25);
      if (error) throw error;
      return data ?? [];
    },
  });
}
