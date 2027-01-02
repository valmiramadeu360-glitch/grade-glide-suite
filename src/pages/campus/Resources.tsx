import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useCampusSelection } from '@/hooks/useCampusSelection';
import { useCampusResources } from '@/hooks/useCampusResources';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ResourceEditor } from '@/components/campus/ResourceEditor';
import { DIRECTORY_LABELS, safeOfficialUrl, type DirectoryKind } from '@/lib/campusResources';
import type { Tables } from '@/integrations/supabase/types';
import { ArrowLeft, CalendarDays, Plus, Pencil, Power, ExternalLink, Mail, Phone, MapPin, Clock } from 'lucide-react';
import { toast } from 'sonner';
type Resource = Tables<'campus_events'> | Tables<'campus_directory_entries'>;
export default function CampusResources({ mode = 'event', manage = false }: {mode?: 'event' | 'directory'; manage?: boolean}) {
  const params = useParams(); const navigate = useNavigate(); const client = useQueryClient();
  const [directoryKind,setDirectoryKind] = useState<DirectoryKind>('laboratory');
  const kind = mode === 'event' ? 'event' : (params.kind && params.kind in DIRECTORY_LABELS ? params.kind as DirectoryKind : directoryKind);
  const [page,setPage] = useState(0); const [editor,setEditor] = useState<Resource | 'new' | null>(null); const [busy,setBusy] = useState<string | null>(null);
  const { campusId } = useCampusSelection();
  const query = useCampusResources(kind,manage,page,params.id, manage || params.id ? undefined : campusId);
  const title = kind === 'event' ? 'Eventos do Campus' : DIRECTORY_LABELS[kind];
  const rows = query.data?.slice(0,25) ?? [];
  async function toggle(row:Resource) {
    if (!window.confirm(row.is_active ? 'Arquivar esta publicação? Ela deixará de aparecer para estudantes.' : 'Reativar esta publicação?')) return;
    setBusy(row.id);
    try {
      const table = kind === 'event' ? 'campus_events' : 'campus_directory_entries';
      const {error} = await supabase.from(table).update({is_active:!row.is_active}).eq('id',row.id).select('id').single();
      if(error) throw error;
      await Promise.all([client.invalidateQueries({queryKey:['campus-resources']}), client.invalidateQueries({queryKey:['home-highlights']})]); toast.success('Publicação atualizada.');
    } catch { toast.error('Não foi possível atualizar a publicação.'); } finally {setBusy(null);}
  }
  if(mode === 'directory' && params.kind && !(params.kind in DIRECTORY_LABELS)) return <p role="alert">Serviço não encontrado.</p>;
  return <div className="page-stack">
    <header className="flex items-center gap-3">{!manage && <Button size="icon" variant="ghost" className="h-14 w-14 shrink-0" aria-label="Voltar" onClick={()=>navigate(params.id ? (kind === 'event' ? '/campus/events' : `/campus/directory/${kind}`) : '/campus')}><ArrowLeft /></Button>}<div className="min-w-0 flex-1"><h1 className="text-xl font-bold break-words">{title}</h1></div>{manage && <Button size="icon" aria-label="Novo cadastro" onClick={()=>setEditor('new')}><Plus /></Button>}</header>
    {manage && mode === 'directory' && <Select value={directoryKind} onValueChange={v=>{setDirectoryKind(v as DirectoryKind);setPage(0);}}><SelectTrigger aria-label="Tipo de serviço"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(DIRECTORY_LABELS).map(([key,label])=><SelectItem value={key} key={key}>{label}</SelectItem>)}</SelectContent></Select>}
    {query.isPending ? <p role="status">Carregando…</p> : query.isError ? <div role="alert"><p>Não foi possível carregar as publicações.</p><Button variant="outline" onClick={()=>void query.refetch()}>Tentar novamente</Button></div> : rows.length === 0 ? <p className="py-8 text-muted-foreground">{params.id ? 'Publicação indisponível.' : 'Nenhuma publicação disponível.'}</p> : <div className="grid gap-4">{rows.map(row=>{
      const url = safeOfficialUrl(row.official_url); const event = 'starts_at' in row ? row : null;
      const directory = 'contact_email' in row ? row : null;
      const path = kind === 'event' ? `/campus/events/${row.id}` : `/campus/directory/${kind}/${row.id}`;
      return <Card key={row.id} className="rounded-lg"><CardContent className="space-y-3 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="text-lg font-bold break-words">{row.title}</h2>{manage && <Badge variant={row.is_active ? 'secondary':'outline'}>{row.is_active ? 'Publicado':'Arquivado'}</Badge>}</div>{manage && <div className="flex shrink-0 gap-1"><Button variant="ghost" size="icon" aria-label={`Editar ${row.title}`} onClick={()=>setEditor(row)}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`${row.is_active ? 'Arquivar':'Reativar'} ${row.title}`} disabled={busy===row.id} onClick={()=>void toggle(row)}><Power /></Button></div>}</div>
      {event && <><p className="flex gap-2 text-sm"><CalendarDays className="h-4 w-4 shrink-0" />{new Date(event.starts_at).toLocaleString('pt-BR')}{event.ends_at ? ` — ${new Date(event.ends_at).toLocaleString('pt-BR')}`:''}</p>{new Date(event.ends_at ?? event.starts_at).getTime() < Date.now() && <Badge variant="outline">Evento encerrado</Badge>}</>}
      {row.location && <p className="flex gap-2 text-sm"><MapPin className="h-4 w-4 shrink-0" />{row.location}</p>}
      <p className={`whitespace-pre-wrap break-words text-sm ${params.id ? '' : 'line-clamp-3'}`}>{row.description}</p>
      {directory && params.id && <div className="space-y-3">{directory.hours && <p className="flex gap-2 text-sm"><Clock className="h-4 w-4 shrink-0" />{directory.hours}</p>}{directory.contact_email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(directory.contact_email) && <Button asChild variant="outline"><a href={`mailto:${directory.contact_email}`}><Mail />Enviar e-mail</a></Button>}{directory.phone && <Button asChild variant="outline"><a href={`tel:${directory.phone.replace(/[^\d+]/g,'')}`}><Phone />Ligar</a></Button>}</div>}
      <div className="flex flex-wrap gap-2">{!params.id && <Button asChild variant="outline"><Link to={path}>Ver detalhes</Link></Button>}{url && <Button asChild><a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink />{event ? 'Inscrição / página oficial':'Página oficial'}</a></Button>}</div>
      </CardContent></Card>;
    })}</div>}
    {!params.id && <div className="flex justify-between"><Button variant="outline" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Anterior</Button><Button variant="outline" disabled={(query.data?.length ?? 0)<=25} onClick={()=>setPage(p=>p+1)}>Próxima página</Button></div>}
    {editor && <ResourceEditor key={editor === 'new' ? kind : editor.id} kind={kind} row={editor === 'new' ? undefined : editor} onClose={()=>setEditor(null)} />}
  </div>;
}
