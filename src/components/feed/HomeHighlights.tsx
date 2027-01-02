import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, GraduationCap, Newspaper, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHomeHighlights } from "@/hooks/useHomeHighlights";

type Highlights = ReturnType<typeof useHomeHighlights>;
type PreviewQuery = { isPending: boolean; isError: boolean; refetch: () => unknown };

function Preview({ label, icon, query, title, detail, to, empty }: {
  label: string; icon: ReactNode; query: PreviewQuery; title?: string;
  detail?: string; to: string; empty: string;
}) {
  return <div className="min-w-0 rounded-xl bg-muted/40 p-3">
    <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-primary">{icon}{label}</p>
    {query.isPending ? <p role="status" className="text-xs text-muted-foreground">Carregando {label.toLowerCase()}…</p>
      : query.isError ? <div role="alert"><p className="text-xs text-muted-foreground">Não foi possível carregar {label.toLowerCase()}.</p><Button variant="link" className="h-auto px-0 py-2 text-xs" onClick={() => void query.refetch()}>Tentar novamente: {label}</Button></div>
      : <Link to={to} className="group block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <p className="flex items-start gap-2 text-sm font-semibold leading-snug"><span className="line-clamp-2 min-w-0 flex-1 break-words">{title ?? empty}</span><ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" /></p>
        <p className="mt-1 text-xs text-muted-foreground">{title ? detail : "Explorar a seção"}</p>
      </Link>}
  </div>;
}

export function HomeHighlights({ highlights }: { highlights: Highlights }) {
  const { events, scholarships, news } = highlights;
  const event = events.data;
  const call = scholarships.data;
  const article = news.data;
  return <section aria-labelledby="home-highlights-title" className="my-3 rounded-2xl border border-border/60 bg-card p-3 sm:p-4">
    <div className="mb-3"><h2 id="home-highlights-title" className="text-sm font-bold">Acontece na sua universidade</h2><p className="mt-0.5 text-xs text-muted-foreground">Eventos, inscrições e leitura para acompanhar.</p></div>
    <div className="grid gap-2 sm:grid-cols-3">
      <Preview label="Eventos" icon={<CalendarDays className="h-4 w-4" />} query={events} title={event?.title}
        detail={event ? new Date(event.starts_at).toLocaleString("pt-BR", { timeZone: "America/Maceio", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) + " · horário de Alagoas" : undefined}
        to={event ? `/campus/events/${event.id}` : "/campus/events"} empty="Sem próximos eventos" />
      <Preview label="Editais e bolsas" icon={<GraduationCap className="h-4 w-4" />} query={scholarships} title={call?.title}
        detail={call?.deadline ? `Inscrições até ${call.deadline.split("-").reverse().join("/")}` : "Sem prazo informado"}
        to={call ? `/campus/scholarships/${call.id}` : "/campus/scholarships"} empty="Sem editais em aberto" />
      <Preview label="Notícias" icon={<Newspaper className="h-4 w-4" />} query={news} title={article?.title}
        detail={article ? `${article.news_channels?.name ?? "Jornal"} · ${article.read_minutes} min` : undefined}
        to={article ? `/news?article=${article.id}` : "/news"} empty="Nenhuma matéria publicada" />
    </div>
  </section>;
}