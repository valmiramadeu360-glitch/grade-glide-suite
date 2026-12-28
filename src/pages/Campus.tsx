import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTenant } from '@/hooks/useTenant';
import { useCampusSelection } from '@/hooks/useCampusSelection';
import { useLibraryRooms } from '@/hooks/useCampusServices';
import { useCampusResources } from '@/hooks/useCampusResources';
import { useRu, LEVEL_META, MEAL_LABEL } from '@/hooks/useRu';
import { Building2, Utensils, BookOpen, Bus, CalendarDays, FlaskConical, Trophy, Map as MapIcon, FileText, Users, ArrowRight } from 'lucide-react';

const services = [
  { title: 'Mapa do Campus', icon: MapIcon, path: '/campus/map' },
  { title: 'Transporte', icon: Bus, path: '/campus/transport' },
  { title: 'Laboratórios', icon: FlaskConical, path: '/campus/directory/laboratory' },
  { title: 'Editais e bolsas', icon: FileText, path: '/campus/scholarships' },
  { title: 'Esportes e atléticas', icon: Trophy, path: '/campus/directory/sport' },
  { title: 'Coordenações', icon: Users, path: '/campus/directory/coordination' },
];
export default function Campus() {
  const { profile, campusName } = useTenant();
  const selection = useCampusSelection();
  const { restaurant, status, menus, loading: ruLoading } = useRu(selection.campusId ?? undefined, Boolean(profile?.is_resident));
  const events = useCampusResources('event', false, 0, undefined, selection.campusId);
  const library = useLibraryRooms();
  const availableRooms = [...library.latest.values()].filter(r => r.status === 'free').length;
  const menu = menus[0];
  const items = Array.isArray(menu?.items) ? menu.items.flatMap(item => typeof item === 'string' ? [item] : item && typeof item === 'object' && 'name' in item && typeof item.name === 'string' ? [item.name] : []) : [];
  const upcoming = (events.data ?? []).filter(e => 'starts_at' in e && new Date(e.ends_at ?? e.starts_at).getTime() >= Date.now()).slice(0, 3);
  return <div className="page-stack animate-in fade-in duration-300">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5"><div className="flex items-center gap-3"><Building2 className="h-8 w-8 text-primary" /><h1 className="text-2xl font-bold">Campus</h1></div><div className="w-full sm:w-72"><Select value={selection.campusId ?? ''} onValueChange={selection.selectCampus} disabled={selection.loading || !selection.campuses.length}><SelectTrigger aria-label="Trocar Campus"><SelectValue placeholder={campusName ?? 'Selecionar campus'} /></SelectTrigger><SelectContent>{selection.campuses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div></header>
    {selection.error && <div role="alert"><p>Não foi possível carregar os campi.</p><Button variant="outline" onClick={() => void selection.retry()}>Tentar novamente</Button></div>}
    <div className="grid gap-6 lg:grid-cols-3"><div className="space-y-6 lg:col-span-2">
      <section className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-xl font-bold"><Utensils className="h-5 w-5 text-primary" />{restaurant?.name ?? 'Restaurante Universitário'}</h2><Button asChild variant="ghost" size="icon" aria-label="Abrir restaurante"><Link to="/campus/ru"><ArrowRight /></Link></Button></div><Badge variant="secondary">{ruLoading ? 'Consultando…' : !restaurant ? 'Não cadastrado' : restaurant.is_open ? 'Aberto' : 'Fechado'}</Badge><dl className="grid grid-cols-2 gap-4"><div><dt className="text-sm text-muted-foreground">Fila estimada</dt><dd className="mt-1 font-semibold">{ruLoading ? '…' : restaurant?.is_open && status?.level ? LEVEL_META[status.level].minutes : 'Sem dados recentes'}</dd></div><div><dt className="text-sm text-muted-foreground">Cardápio {menu ? MEAL_LABEL[menu.meal] : ''}</dt><dd className="mt-1 break-words font-semibold">{ruLoading ? '…' : items.slice(0, 3).join(', ') || 'Não publicado'}</dd></div></dl><Button asChild variant="outline"><Link to="/campus/ru">Abrir restaurante<ArrowRight /></Link></Button></section>
      <section className="space-y-4 border-b border-border pb-6"><h2 className="flex items-center gap-2 text-xl font-bold"><BookOpen className="h-5 w-5 text-primary" />Biblioteca</h2><p className="text-sm text-muted-foreground">{library.error ? 'Disponibilidade indisponível no momento.' : !selection.campusId ? 'Selecione um campus.' : library.loading ? 'Consultando salas…' : !library.rooms.length ? 'Nenhuma sala cadastrada neste campus.' : `${availableRooms} salas com relato recente de disponibilidade · ${library.rooms.length} cadastradas`}</p><Button asChild variant="outline"><Link to="/campus/library">Ver salas<ArrowRight /></Link></Button></section>
      <section className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm"><h2 className="text-lg font-bold">Serviços do Campus</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{services.map(s => <Button key={s.path} asChild variant="outline" className="h-auto min-h-28 justify-start whitespace-normal rounded-2xl border-border bg-background p-4 text-left transition-colors hover:border-primary/50 hover:bg-primary/5"><Link to={s.path} className="flex flex-col items-start gap-3"><s.icon className="h-5 w-5 text-primary" /><span className="text-left">{s.title}</span></Link></Button>)}</div></section>
    </div><section className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm"><div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-lg font-bold"><CalendarDays className="h-5 w-5 text-primary" />Eventos</h2><Button asChild variant="ghost"><Link to="/campus/events">Ver todos</Link></Button></div>{events.isPending ? <p role="status">Carregando…</p> : events.isError ? <div role="alert"><p>Não foi possível carregar os eventos.</p><Button variant="outline" onClick={() => void events.refetch()}>Tentar novamente</Button></div> : !upcoming.length ? <p className="text-sm text-muted-foreground">Nenhum evento próximo publicado.</p> : upcoming.map(e => <article key={e.id} className="space-y-2 rounded-2xl border border-border bg-background p-4"><h3 className="font-bold break-words">{e.title}</h3>{'starts_at' in e && <p className="text-sm text-muted-foreground">{new Date(e.starts_at).toLocaleString('pt-BR')}</p>}<p className="text-sm break-words">{e.location}</p><Button asChild variant="outline"><Link to={`/campus/events/${e.id}`}>Ver detalhes</Link></Button></article>)}</section></div>
  </div>;
}
