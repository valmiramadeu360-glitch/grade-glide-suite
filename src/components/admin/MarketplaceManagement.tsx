import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { queryKeys } from '@/lib/queryKeys';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Store, Power, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';
export default function MarketplaceManagement() {
  const { user } = useAuth(); const { profile } = useTenant(); const client = useQueryClient();
  const [mode, setMode] = useState('listings'); const [search, setSearch] = useState(''); const [page, setPage] = useState(0); const [busy, setBusy] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ['admin-marketplace', ...queryKeys.scope(user?.id, profile?.university_id), mode, page],
    enabled: !!user,
    queryFn: async () => {
      if (mode === 'shops') { const { data, error } = await supabase.from('shops').select('id,nome,tipo,is_active,university_id').order('created_at', { ascending: false }).range(page * 25, page * 25 + 25); if (error) throw error; return { shops: data ?? [], listings: [] }; }
      const { data, error } = await supabase.from('listings').select('*').order('created_at', { ascending: false }).range(page * 25, page * 25 + 25); if (error) throw error; return { shops: [], listings: data ?? [] };
    },
  });
  async function toggle(row: Tables<'listings'>) {
    if (!window.confirm(`${row.is_active ? 'Pausar' : 'Reativar'} este anúncio?`)) return;
    setBusy(row.id);
    try {
      const { error } = await supabase.from('listings').update({ is_active: !row.is_active }).eq('id', row.id).select('id').single();
      if (error) throw error;
      await Promise.all(['admin-marketplace', 'marketplace', 'marketplace-listings'].map(key => client.invalidateQueries({ queryKey: [key] })));
      toast.success('Anúncio atualizado.');
    } catch { toast.error('Não foi possível atualizar o anúncio.'); } finally { setBusy(null); }
  }
  const matches = (name: string) => name.toLocaleLowerCase('pt-BR').includes(search.trim().toLocaleLowerCase('pt-BR'));
  const total = mode === 'shops' ? query.data?.shops.length ?? 0 : query.data?.listings.length ?? 0;
  return <div className="page-stack"><h2 className="flex items-center gap-2 text-xl font-bold"><Store />Lojas e anúncios</h2><div className="flex flex-wrap gap-3"><Select value={mode} onValueChange={v => { setMode(v); setPage(0); setSearch(''); }}><SelectTrigger className="w-48" aria-label="Tipo de cadastro"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="listings">Anúncios</SelectItem><SelectItem value="shops">Lojas</SelectItem></SelectContent></Select><Input className="min-w-0 flex-1" aria-label="Buscar nesta página" placeholder="Buscar nesta página" value={search} onChange={e => setSearch(e.target.value)} /></div>
    {query.isPending ? <p role="status">Carregando…</p> : query.isError ? <div role="alert"><p>Não foi possível carregar o Mercado.</p><Button variant="outline" onClick={() => void query.refetch()}>Tentar novamente</Button></div> : <div className="divide-y divide-border">{mode === 'shops' ? query.data?.shops.slice(0, 25).filter(r => matches(r.nome)).map(r => <article key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><h3 className="font-bold break-words">{r.nome}</h3><p className="text-sm text-muted-foreground">{r.tipo}</p><Badge variant="outline">{r.is_active ? 'Ativa' : 'Inativa'}</Badge></div><Button asChild variant="outline"><Link to={`/shop/${r.id}`}><ExternalLink />Ver loja</Link></Button></article>) : query.data?.listings.slice(0, 25).filter(r => matches(r.titulo)).map(r => <article key={r.id} className="space-y-3 py-4"><h3 className="font-bold break-words">{r.titulo}</h3><Badge variant="outline">{r.is_active ? 'Publicado' : 'Pausado'}</Badge><p className="line-clamp-2 text-sm text-muted-foreground break-words">{r.descricao}</p><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to={`/listing/${r.id}`}><ExternalLink />Ver anúncio</Link></Button><Button variant="outline" disabled={busy === r.id} onClick={() => void toggle(r)}><Power />{r.is_active ? 'Pausar' : 'Reativar'}</Button></div></article>)}{total === 0 && <p className="py-8 text-muted-foreground">Nenhum cadastro encontrado.</p>}</div>}
    <div className="flex justify-between gap-3"><Button variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Anterior</Button><Button variant="outline" disabled={total <= 25} onClick={() => setPage(p => p + 1)}>Próxima página</Button></div>
  </div>;
}
