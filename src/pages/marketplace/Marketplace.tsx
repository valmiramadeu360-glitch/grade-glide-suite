import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, Store, Heart, X, Loader2, ArrowUpDown, Sparkles, PackageSearch, ShieldCheck, RotateCcw } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTenant } from "@/hooks/useTenant";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys, PAGE_SIZE } from "@/lib/queryKeys";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/components/PullToRefreshIndicator";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ListingCard } from "@/components/marketplace/ListingCard";
import {
  CONDICOES, SECTIONS, fetchListings, fetchMyFavoriteIds, toggleFavorite, type ShopTipo,
} from "@/lib/marketplace";

type Sort = "recent" | "price_asc" | "price_desc" | "popular";

const EMPTY_FAVORITES = new Set<string>();

const SORT_OPTIONS: { id: Sort; label: string }[] = [
  { id: "recent", label: "Mais recentes" },
  { id: "price_asc", label: "Menor preço" },
  { id: "price_desc", label: "Maior preço" },
  { id: "popular", label: "Mais vistos" },
];

export default function Marketplace() {
  const { user } = useAuth();
  const { university } = useTenant();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const sectionId = (params.get("s") as ShopTipo) || "produto";
  const section = SECTIONS.find((s) => s.id === sectionId) ?? SECTIONS[0];
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const scope = queryKeys.scope(user?.id, university?.id);
  const listingKey = ["marketplace", ...scope, section.listingTipo];
  const favoriteKey = ["marketplace-favorites", ...scope];
  const listingQuery = useInfiniteQuery({
    queryKey: listingKey,
    enabled: !!user && !!university,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => fetchListings({ tipo: section.listingTipo, limit: PAGE_SIZE, offset: pageParam }),
    getNextPageParam: (last, pages) => last.length === PAGE_SIZE ? pages.length * PAGE_SIZE : undefined,
  });
  const favoriteQuery = useQuery({ queryKey: favoriteKey, enabled: !!user, queryFn: () => fetchMyFavoriteIds(user?.id ?? "") });
  const listings = useMemo(() => listingQuery.data?.pages.flat() ?? [], [listingQuery.data]);
  const loading = listingQuery.isLoading;
  const favs = favoriteQuery.data ?? EMPTY_FAVORITES;
  const setFavs = (update: (current: Set<string>) => Set<string>) => queryClient.setQueryData<Set<string>>(favoriteKey, current => update(current ?? new Set()));
  const ptr = usePullToRefresh(async () => { await Promise.all([listingQuery.refetch(), favoriteQuery.refetch()]); });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [condicao, setCondicao] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("recent");

  useEffect(() => { setCategory(null); setCondicao(null); }, [section.listingTipo]);

  async function onFav(id: string) {
    if (!user) return;
    const isFav = favs.has(id);
    setFavs((prev) => { const next = new Set(prev); if (isFav) next.delete(id); else next.add(id); return next; });
    try { await toggleFavorite(user.id, id, isFav); }
    catch { await favoriteQuery.refetch(); toast({ title: "Não foi possível atualizar favorito", variant: "destructive" }); }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = minPrice ? Number(minPrice.replace(",", ".")) : null;
    const max = maxPrice ? Number(maxPrice.replace(",", ".")) : null;
    const list = listings.filter((l) => {
      if (onlyFavs && !favs.has(l.id)) return false;
      if (category && l.categoria !== category) return false;
      if (condicao && l.condicao !== condicao) return false;
      if (min !== null && (l.preco ?? 0) < min) return false;
      if (max !== null && (l.preco ?? 0) > max) return false;
      if (q && !(l.titulo + " " + (l.descricao ?? "") + " " + (l.shop?.nome ?? "") + " " + (l.categoria ?? "")).toLowerCase().includes(q)) return false;
      return true;
    });
    const sorted = [...list];
    if (sort === "price_asc") sorted.sort((a, b) => (a.preco ?? 0) - (b.preco ?? 0));
    if (sort === "price_desc") sorted.sort((a, b) => (b.preco ?? 0) - (a.preco ?? 0));
    if (sort === "popular") sorted.sort((a, b) => b.view_count - a.view_count);
    return sorted;
  }, [listings, search, category, condicao, minPrice, maxPrice, sort, onlyFavs, favs]);

  const activeFilters = [minPrice, maxPrice, condicao].filter(Boolean).length + (category ? 1 : 0) + (sort !== "recent" ? 1 : 0);
  const hasAnyFilter = activeFilters > 0 || onlyFavs || search.length > 0;
  const clearFilters = () => { setMinPrice(""); setMaxPrice(""); setCondicao(null); setCategory(null); setSort("recent"); setOnlyFavs(false); setSearch(""); };
  const activeSort = SORT_OPTIONS.find((option) => option.id === sort)?.label ?? "Mais recentes";

  return (
    <div className="page-stack animate-in fade-in duration-300">
      <PullToRefreshIndicator {...ptr} />

      <section className="relative isolate overflow-hidden rounded-[30px] border border-primary/15 bg-gradient-to-br from-primary/15 via-card to-card p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 -z-10 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 -z-10 h-44 w-44 rounded-full bg-primary/10 blur-3xl" />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-background/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">
              <Sparkles className="h-3 w-3" /> Seu campus, seu comércio
            </div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Marketplace<span className="text-primary">.</span></h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Descubra oportunidades, encontre serviços e apoie quem faz parte da sua universidade.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-foreground/75">
              <ShieldCheck className="h-4 w-4 text-primary" /> Comunidade de {university?.acronym ?? "seu campus"}
            </p>
          </div>
          <Button onClick={() => navigate("/marketplace/minha-loja?s=" + section.id)} className="h-10 shrink-0 rounded-2xl px-3 text-xs font-bold shadow-lg shadow-primary/15 sm:h-11 sm:px-4 sm:text-sm">
            <Store className="mr-1.5 h-4 w-4" /> <span className="hidden sm:inline">Minha loja</span><span className="sm:hidden">Vender</span>
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold tracking-tight">O que você procura?</h2>
            <p className="text-xs text-muted-foreground">Escolha uma categoria para explorar</p>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{String(SECTIONS.findIndex((item) => item.id === section.id) + 1).padStart(2, "0")} / 03</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {SECTIONS.map((item, index) => {
            const Icon = item.icon;
            const active = item.id === section.id;
            const subtitles = ["Encontre seu próximo achado", "Talentos do seu campus", "Comida perto de você"];
            return (
              <button key={item.id} type="button" onClick={() => setParams({ s: item.id }, { replace: true })}
                aria-pressed={active}
                className={cn(
                  "group relative flex min-h-[112px] flex-col items-start justify-between overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 active:scale-[0.98] sm:min-h-[126px] sm:p-4",
                  active ? "border-primary/50 bg-primary text-primary-foreground shadow-lg shadow-primary/15" : "border-border/50 bg-card hover:border-primary/30 hover:bg-primary/[0.035]",
                )}>
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", active ? "bg-primary-foreground/15" : "bg-primary/10 text-primary")}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-3 min-w-0">
                  <p className="text-xs font-extrabold sm:text-sm">{item.label}</p>
                  <p className={cn("mt-0.5 hidden text-[10px] leading-snug sm:block", active ? "text-primary-foreground/75" : "text-muted-foreground")}>{subtitles[index]}</p>
                </div>
                {active && <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-primary-foreground shadow-[0_0_0_4px_hsl(var(--primary-foreground)/0.12)]" />}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={"Buscar em " + section.label.toLowerCase() + "..."}
            className="h-14 rounded-2xl border-border/60 bg-card pl-12 pr-12 text-sm shadow-sm placeholder:text-muted-foreground/70 focus-visible:ring-primary/30" />
          {search && <button type="button" aria-label="Limpar busca" onClick={() => setSearch("")} className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setFiltersOpen(true)} className="relative h-10 flex-1 justify-center rounded-xl border-border/60 bg-card text-xs font-bold sm:flex-none sm:px-4">
            <SlidersHorizontal className="mr-2 h-4 w-4" /> Filtros
            {activeFilters > 0 && <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{activeFilters}</span>}
          </Button>
          <Button variant={onlyFavs ? "default" : "outline"} onClick={() => setOnlyFavs((value) => !value)} className="h-10 flex-1 rounded-xl text-xs font-bold sm:flex-none sm:px-4" aria-pressed={onlyFavs}>
            <Heart className={cn("mr-2 h-4 w-4", onlyFavs && "fill-current")} /> Favoritos
          </Button>
          <div className="ml-auto hidden items-center gap-1.5 text-xs font-semibold text-muted-foreground sm:flex">
            <ArrowUpDown className="h-3.5 w-3.5" /> {activeSort}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-black tracking-tight">Explore {section.label.toLowerCase()}</h2>
            <p className="text-xs text-muted-foreground">{loading ? "Buscando oportunidades..." : filtered.length + (filtered.length === 1 ? " anúncio encontrado" : " anúncios encontrados")}</p>
          </div>
          {hasAnyFilter && <button type="button" onClick={clearFilters} className="flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline"><RotateCcw className="h-3 w-3" /> Limpar tudo</button>}
        </div>

        <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 scrollbar-none sm:mx-0 sm:px-0">
          <Chip active={!category} onClick={() => setCategory(null)}>Tudo</Chip>
          {section.categories.map((item) => <Chip key={item} active={category === item} onClick={() => setCategory(category === item ? null : item)}>{item}</Chip>)}
        </div>

        {listingQuery.isError ? (
          <div role="alert" className="rounded-3xl border border-destructive/20 bg-destructive/5 px-5 py-10 text-center">
            <PackageSearch className="mx-auto mb-3 h-9 w-9 text-destructive/70" />
            <p className="font-bold">Não conseguimos carregar os anúncios</p>
            <p className="mt-1 text-sm text-muted-foreground">Verifique sua conexão e tente novamente.</p>
            <Button variant="outline" onClick={() => listingQuery.refetch()} className="mt-4 rounded-xl">Tentar novamente</Button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => <div key={index} className="overflow-hidden rounded-2xl border border-border/40 bg-card"><div className="aspect-square animate-pulse bg-muted" /><div className="space-y-2 p-3"><div className="h-4 w-2/5 animate-pulse rounded bg-muted" /><div className="h-3 w-4/5 animate-pulse rounded bg-muted" /><div className="h-3 w-3/5 animate-pulse rounded bg-muted" /></div></div>)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-border/70 bg-card/60 px-5 py-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><PackageSearch className="h-7 w-7" /></div>
            <p className="font-extrabold">{hasAnyFilter ? "Nenhum resultado com esses filtros" : "Oportunidades chegando em breve"}</p>
            <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-muted-foreground">{hasAnyFilter ? "Experimente remover algum filtro ou buscar por outro termo." : "Ainda não há anúncios nesta categoria. Que tal ser a primeira pessoa a publicar?"}</p>
            {hasAnyFilter ? <Button variant="outline" className="mt-4 rounded-xl" onClick={clearFilters}>Limpar filtros</Button> : <Button className="mt-4 rounded-xl" onClick={() => navigate("/marketplace/minha-loja?s=" + section.id)}>Criar meu primeiro anúncio</Button>}
            {listingQuery.hasNextPage && <Button variant="ghost" className="mt-2 rounded-xl" onClick={() => listingQuery.fetchNextPage()}>Carregar mais anúncios</Button>}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {filtered.map((listing) => <ListingCard key={listing.id} listing={listing} isFav={favs.has(listing.id)} onToggleFav={() => onFav(listing.id)} />)}
          </div>
        )}

        {listingQuery.hasNextPage && filtered.length > 0 && <Button variant="outline" className="h-12 w-full rounded-2xl border-border/60 bg-card font-bold" disabled={listingQuery.isFetchingNextPage} onClick={() => listingQuery.fetchNextPage()}>{listingQuery.isFetchingNextPage ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Carregando...</> : "Ver mais anúncios"}</Button>}
      </section>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="rounded-t-[28px]">
          <SheetHeader className="text-left">
            <SheetTitle className="text-xl font-black">Refine sua busca</SheetTitle>
            <SheetDescription>Combine os filtros para encontrar exatamente o que procura.</SheetDescription>
          </SheetHeader>
          <div className="space-y-5 py-5">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Faixa de preço (R$)</Label>
              <div className="flex items-center gap-2">
                <Input inputMode="decimal" placeholder="Mínimo" value={minPrice} onChange={(e) => setMinPrice(e.target.value.replace(/[^0-9,.]/g, ""))} className="h-12 rounded-xl bg-card" />
                <span className="text-muted-foreground">até</span>
                <Input inputMode="decimal" placeholder="Máximo" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/[^0-9,.]/g, ""))} className="h-12 rounded-xl bg-card" />
              </div>
            </div>
            {section.id === "produto" && <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Condição do produto</Label><div className="flex flex-wrap gap-2">{CONDICOES.map((item) => <Chip key={item.id} active={condicao === item.id} onClick={() => setCondicao(condicao === item.id ? null : item.id)}>{item.label}</Chip>)}</div></div>}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Ordenar resultados</Label>
              <div className="grid grid-cols-2 gap-2">{SORT_OPTIONS.map((item) => <button key={item.id} type="button" onClick={() => setSort(item.id)} className={cn("rounded-xl border px-3 py-3 text-left text-xs font-bold transition-colors", sort === item.id ? "border-primary bg-primary/10 text-primary" : "border-border/60 bg-card text-muted-foreground hover:text-foreground")}>{item.label}</button>)}</div>
            </div>
            <div className="flex gap-2 border-t border-border/50 pt-4">
              <Button variant="outline" className="h-12 flex-1 rounded-xl" onClick={() => { setMinPrice(""); setMaxPrice(""); setCondicao(null); setSort("recent"); }}>Limpar filtros</Button>
              <Button className="h-12 flex-1 rounded-xl font-bold" onClick={() => setFiltersOpen(false)}>Ver {filtered.length} resultados</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} aria-pressed={active} className={cn("shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold transition-all", active ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/15" : "border-border/50 bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground")}>{children}</button>;
}
