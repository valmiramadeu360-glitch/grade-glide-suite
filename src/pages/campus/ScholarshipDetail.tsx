import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { queryKeys } from '@/lib/queryKeys';
import { deadlineExpired, safeOfficialUrl } from '@/lib/campusResources';
import { SCHOLARSHIP_KIND_LABEL } from '@/hooks/useCampusServices';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, CalendarPlus, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
export default function ScholarshipDetail() {
  const {id} = useParams(); const {user} = useAuth(); const {profile} = useTenant(); const navigate = useNavigate(); const [saving,setSaving] = useState(false);
  const query = useQuery({queryKey:['scholarship-detail',...queryKeys.scope(user?.id,profile?.university_id),id],enabled:!!user && !!id && !!profile?.university_id,queryFn:async()=>{const {data,error} = await supabase.from('scholarship_calls').select('*').eq('id',id ?? '').eq('university_id',profile?.university_id ?? '').eq('is_active',true).maybeSingle();if(error) throw error; return data;}});
  const call = query.data; const url = safeOfficialUrl(call?.official_url);
  async function addReminder() { if(!call) return; setSaving(true);try {const {error} = await supabase.rpc('add_scholarship_reminder',{_call_id:call.id});if(error) throw error;toast.success('Prazo na sua agenda, sem duplicar lembretes.');navigate('/reminders');}catch{toast.error('Não foi possível adicionar o prazo à agenda.');}finally{setSaving(false);}}
  return <div className="page-stack"><header className="flex items-center gap-3"><Button size="icon" variant="ghost" className="h-14 w-14 shrink-0" aria-label="Voltar para editais" onClick={()=>navigate('/campus/scholarships')}><ArrowLeft /></Button><h1 className="text-xl font-bold">Edital</h1></header>{query.isPending ? <p role="status">Carregando…</p> : query.isError ? <div role="alert"><p>Não foi possível carregar o edital.</p><Button onClick={()=>void query.refetch()}>Tentar novamente</Button></div> : !call ? <p>Edital indisponível.</p> : <><Badge className="self-start">{SCHOLARSHIP_KIND_LABEL[call.kind] ?? call.kind}</Badge><h2 className="text-2xl font-bold break-words">{call.title}</h2><p className="text-muted-foreground">{call.organization}</p><div className="flex flex-wrap gap-2">{call.courses.map(c=><Badge key={c} variant="secondary">{c}</Badge>)}</div><dl className="grid grid-cols-1 gap-3 sm:grid-cols-3"><div><dt className="text-sm text-muted-foreground">Bolsa</dt><dd className="font-semibold">{call.stipend == null ? 'Não informado' : Number(call.stipend).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</dd></div><div><dt className="text-sm text-muted-foreground">Carga horária</dt><dd>{call.workload_hours == null ? 'Não informada' : `${call.workload_hours}h`}</dd></div><div><dt className="text-sm text-muted-foreground">Data de Entrega</dt><dd>{call.deadline ? new Date(`${call.deadline}T12:00:00-03:00`).toLocaleDateString('pt-BR') : 'Não informada'}</dd></div></dl><p className="whitespace-pre-wrap break-words leading-relaxed">{call.description || 'Consulte os requisitos e documentos na publicação oficial.'}</p>{deadlineExpired(call.deadline) && <p className="text-destructive">Prazo encerrado</p>}<div className="flex flex-wrap gap-3">{url && <Button asChild><a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink />Edital oficial</a></Button>}<Button variant="outline" disabled={saving || !call.deadline || deadlineExpired(call.deadline)} onClick={()=>void addReminder()}><CalendarPlus />Lembrar prazo de inscrição</Button></div></>}</div>;
}
