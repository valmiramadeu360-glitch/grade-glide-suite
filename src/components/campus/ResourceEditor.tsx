import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/hooks/useTenant';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { safeOfficialUrl, DIRECTORY_LABELS, type DirectoryKind } from '@/lib/campusResources';
import type { Tables } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
type Resource = Tables<'campus_events'> | Tables<'campus_directory_entries'>;
function localDate(value?: string | null) { if (!value) return ''; const d = new Date(value); return new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,16); }
export function ResourceEditor({ kind, row, onClose }: {kind: 'event' | DirectoryKind; row?: Resource; onClose: () => void}) {
  const { profile } = useTenant(); const client = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form,setForm] = useState({ university_id: row?.university_id ?? profile?.university_id ?? '', campus_id: row?.campus_id ?? 'all', title: row?.title ?? '', description: row?.description ?? '', location: row?.location ?? '', official_url: row?.official_url ?? '', starts_at: localDate(row && 'starts_at' in row ? row.starts_at : null), ends_at: localDate(row && 'ends_at' in row ? row.ends_at : null), contact_email: row && 'contact_email' in row ? row.contact_email ?? '' : '', phone: row && 'phone' in row ? row.phone ?? '' : '', hours: row && 'hours' in row ? row.hours ?? '' : '' });
  const universities = useQuery({ queryKey: ['admin-universities'], queryFn: async () => { const {data,error} = await supabase.from('universities').select('id,name').order('name'); if(error) throw error; return data ?? []; } });
  const campuses = useQuery({ queryKey: ['admin-campuses',form.university_id], enabled: !!form.university_id, queryFn: async () => { const {data,error} = await supabase.from('campuses').select('id,name').eq('university_id',form.university_id).order('name'); if(error) throw error; return data ?? []; } });
  function field(name: keyof typeof form, value: string) { setForm(f => ({...f,[name]:value})); }
  async function save() {
    if (!form.title.trim() || !form.university_id) return toast.error('Informe título e universidade.');
    if (form.official_url && !safeOfficialUrl(form.official_url)) return toast.error('Informe um link http ou https válido.');
    if (kind === 'event' && (!form.starts_at || (form.ends_at && new Date(form.ends_at) < new Date(form.starts_at)))) return toast.error('Confira o início e o término do evento.');
    setSaving(true);
    try {
      const base = { university_id: form.university_id, campus_id: form.campus_id === 'all' ? null : form.campus_id, title:form.title.trim(), description:form.description.trim(), location:form.location.trim() || null, official_url:safeOfficialUrl(form.official_url) };
      if (kind === 'event') {
        const payload = {...base,starts_at:new Date(form.starts_at).toISOString(),ends_at:form.ends_at ? new Date(form.ends_at).toISOString() : null};
        const result = row ? await supabase.from('campus_events').update(payload).eq('id',row.id).select('id').single() : await supabase.from('campus_events').insert(payload).select('id').single();
        if(result.error) throw result.error;
      } else {
        const payload = {...base,kind,contact_email:form.contact_email.trim() || null,phone:form.phone.trim() || null,hours:form.hours.trim() || null};
        const result = row ? await supabase.from('campus_directory_entries').update(payload).eq('id',row.id).select('id').single() : await supabase.from('campus_directory_entries').insert(payload).select('id').single();
        if(result.error) throw result.error;
      }
      await Promise.all([client.invalidateQueries({queryKey:['campus-resources']}), client.invalidateQueries({queryKey:['home-highlights']})]); toast.success('Publicação salva.'); onClose();
    } catch { toast.error('Não foi possível salvar. Confira os dados e tente novamente.'); } finally { setSaving(false); }
  }
  return <Dialog open onOpenChange={open => {if(!open && !saving) onClose();}}><DialogContent className="max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>{row ? 'Editar' : 'Novo cadastro'} · {kind === 'event' ? 'Evento' : DIRECTORY_LABELS[kind]}</DialogTitle></DialogHeader><form className="space-y-4" onSubmit={e => {e.preventDefault(); void save();}}>
    <Label>Universidade<Select value={form.university_id} onValueChange={v=>setForm(f=>({...f,university_id:v,campus_id:'all'}))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{universities.data?.map(u=><SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent></Select></Label>
    <Label>Campus<Select value={form.campus_id} onValueChange={v=>field('campus_id',v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Toda a universidade</SelectItem>{campuses.data?.map(c=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></Label>
    <Label htmlFor="resource-title">Título</Label><Input id="resource-title" required maxLength={200} value={form.title} onChange={e=>field('title',e.target.value)} />
    <Label htmlFor="resource-description">Descrição e orientações</Label><Textarea id="resource-description" rows={5} value={form.description} onChange={e=>field('description',e.target.value)} />
    <Label htmlFor="resource-location">Local</Label><Input id="resource-location" value={form.location} onChange={e=>field('location',e.target.value)} />
    {kind === 'event' ? <div className="grid gap-3 sm:grid-cols-2"><Label>Início<Input required type="datetime-local" value={form.starts_at} onChange={e=>field('starts_at',e.target.value)} /></Label><Label>Término<Input type="datetime-local" value={form.ends_at} onChange={e=>field('ends_at',e.target.value)} /></Label></div> : <><Label>E-mail institucional<Input type="email" value={form.contact_email} onChange={e=>field('contact_email',e.target.value)} /></Label><Label>Telefone<Input value={form.phone} onChange={e=>field('phone',e.target.value)} /></Label><Label>Horários de atendimento<Input value={form.hours} onChange={e=>field('hours',e.target.value)} /></Label></>}
    <Label htmlFor="resource-link">Link oficial</Label><Input id="resource-link" type="url" value={form.official_url} onChange={e=>field('official_url',e.target.value)} />
    {(universities.isError || campuses.isError) && <p role="alert" className="text-destructive">Não foi possível carregar o catálogo.</p>}
    <Button type="submit" disabled={saving || universities.isError || campuses.isError}>{saving && <Loader2 className="animate-spin" />}Salvar</Button>
  </form></DialogContent></Dialog>;
}
