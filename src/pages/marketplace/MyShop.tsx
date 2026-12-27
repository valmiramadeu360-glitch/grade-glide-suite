import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Eye, Heart, Loader2, Pencil, PlusCircle, Store, Trash2, Search, PackageCheck, PauseCircle, PlayCircle, ExternalLink, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ShopFormDialog } from "@/components/marketplace/ShopFormDialog";
import { ListingFormDialog } from "@/components/marketplace/ListingFormDialog";
import { MEDIA_BUCKET, SECTIONS, formatPreco, type Condicao, type Listing, type ListingTipo, type Shop, type ShopTipo } from "@/lib/marketplace";

interface ListingRow extends Listing {
  coverUrl: string | null;
  favoriteCount: number;
}

export default function MyShop() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tipo = ((params.get("s") as ShopTipo) || "produto");
  const section = SECTIONS.find((x) => x.id === tipo) ?? SECTIONS[0];

  const [loading, setLoading] = useState(true);
  const loadRequest = useRef(0);
  const [shop, setShop] = useState<Shop | null>(null);
  const [listings, setListings] = useState<ListingRow[]>([]);
  const [shopDialogOpen, setShopDialogOpen] = useState(false);
  const [listingDialogOpen, setListingDialogOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [listingSearch, setListingSearch] = useState("");
  const [listingStatus, setListingStatus] = useState<"all" | "active" | "paused">("all");

  const load = useCallback(async () => {
    const requestId = ++loadRequest.current;
    if (!user) return;
    setLoading(true);

    try {
      const { data: shopRow, error: shopError } = await supabase
        .from("shops")
        .select("*")
        .eq("owner_user_id", user.id)
        .eq("tipo", tipo)
        .maybeSingle();
      if (shopError) throw shopError;
      if (requestId !== loadRequest.current) return;

      const currentShop = shopRow as Shop | null;
      setShop(currentShop);
      if (!currentShop) {
        setListings([]);
        return;
      }

      const [{ data: rows, error: listingsError }, { data: totals, error: totalsError }] = await Promise.all([
        supabase
          .from("listings")
          .select("*, listing_photos(url, ordem)")
          .eq("shop_id", currentShop.id)
          .order("created_at", { ascending: false }),
        supabase.rpc("get_shop_favorite_totals", { _shop_id: currentShop.id }),
      ]);
      if (listingsError) throw listingsError;
      if (requestId !== loadRequest.current) return;
      if (totalsError) toast({ title: "Não foi possível carregar os favoritos", variant: "destructive" });

      const counts = new Map((totals ?? []).map(row => [row.listing_id, Number(row.favorite_count)]));
      const mapped: ListingRow[] = (rows ?? []).map(row => {
        const photos = [...(row.listing_photos ?? [])].sort((a, b) => a.ordem - b.ordem);
        const photoUrls = photos.map(photo =>
          supabase.storage.from(MEDIA_BUCKET).getPublicUrl(photo.url).data.publicUrl
        );
        const listing: Listing = {
          id: row.id,
          shop_id: row.shop_id,
          university_id: row.university_id,
          tipo: row.tipo as ListingTipo,
          titulo: row.titulo,
          descricao: row.descricao,
          preco: row.preco == null ? null : Number(row.preco),
          categoria: row.categoria,
          condicao: row.condicao as Condicao | null,
          prazo_entrega: row.prazo_entrega,
          modalidade: row.modalidade as Listing["modalidade"],
          is_active: row.is_active,
          view_count: row.view_count,
          created_at: row.created_at,
          photos: photoUrls,
        };
        return {
          ...listing,
          coverUrl: photoUrls[0] ?? null,
          favoriteCount: counts.get(row.id) ?? 0,
        };
      });
      setListings(mapped);
    } catch (error) {
      if (requestId !== loadRequest.current) return;
      console.error("Erro ao carregar painel da loja:", error);
      toast({
        title: "Não foi possível carregar sua loja",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      if (requestId === loadRequest.current) setLoading(false);
    }
  }, [user, tipo, toast]);

  useEffect(() => { load(); }, [load]);

  // Abre direto a edição: /marketplace/minha-loja?edit=<id>
  useEffect(() => {
    const editId = params.get("edit");
    if (!editId || listings.length === 0) return;
    const l = listings.find((x) => x.id === editId);
    if (l) { setEditingListing(l); setListingDialogOpen(true); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listings]);

  const switcher = (
    <div className="grid grid-cols-3 gap-2">
      {SECTIONS.map((x) => (
        <button key={x.id} type="button" onClick={() => setParams({ s: x.id }, { replace: true })}
          className={cn("flex items-center justify-center gap-1.5 rounded-2xl border p-2.5 text-xs font-bold", x.id === tipo ? "border-primary bg-primary/10 text-primary" : "border-border/40 bg-card text-muted-foreground")}>
          <x.icon className="h-4 w-4" />{x.label}
        </button>
      ))}
    </div>
  );

  async function togglePause(listing: Listing) {
    const { error } = await supabase.from("listings").update({ is_active: !listing.is_active }).eq("id", listing.id);
    if (error) return toast({ title: "Não foi possível atualizar", variant: "destructive" });
    setListings((prev) => prev.map((l) => (l.id === listing.id ? { ...l, is_active: !l.is_active } : l)));
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const { error } = await supabase.from("listings").delete().eq("id", deleteTarget.id);
    if (error) {
      toast({ title: "Não foi possível excluir", variant: "destructive" });
    } else {
      setListings((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      toast({ title: "Anúncio excluído" });
    }
    setDeleteTarget(null);
  }

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  }

  // ---------- sem loja ainda ----------
  if (!shop) {
    return (
      <div className="mx-auto max-w-xl space-y-5 px-4 py-6"><div className="space-y-1"><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Área do vendedor</p><h1 className="text-2xl font-black tracking-tight">Sua loja começa aqui</h1><p className="text-sm text-muted-foreground">Escolha o que deseja oferecer à comunidade do campus.</p></div>{switcher}<div className="flex flex-col items-center gap-4 rounded-[28px] border border-dashed border-primary/25 bg-gradient-to-b from-primary/[0.07] to-card px-6 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary"><Store className="h-7 w-7" /></div>
        <h1 className="text-xl font-extrabold">Crie sua loja de {section.label.toLowerCase()}</h1>
        <p className="text-sm text-muted-foreground">Qualquer estudante pode vender. Sua loja aparece só para quem é da sua universidade.</p>
        <Button onClick={() => setShopDialogOpen(true)} className="mt-2 h-12 rounded-2xl px-6 font-bold">Criar minha loja</Button>
        <ShopFormDialog open={shopDialogOpen} onOpenChange={setShopDialogOpen} shop={null} onSaved={setShop} tipo={tipo} />
      </div></div>
    );
  }

  const activeListings = listings.filter((l) => l.is_active).length;
  const pausedListings = listings.length - activeListings;
  const visibleListings = listings.filter((l) => {
    const matchesStatus = listingStatus === "all" || (listingStatus === "active" ? l.is_active : !l.is_active);
    const term = listingSearch.trim().toLocaleLowerCase("pt-BR");
    return matchesStatus && (!term || l.titulo.toLocaleLowerCase("pt-BR").includes(term) || (l.categoria ?? "").toLocaleLowerCase("pt-BR").includes(term));
  });
  const totalViews = listings.reduce((sum, l) => sum + l.view_count, 0);
  const totalFavorites = listings.reduce((sum, l) => sum + l.favoriteCount, 0);

  return (
    <div className="page-stack">
      <div className="space-y-1"><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Painel do vendedor</p><h1 className="text-2xl font-black tracking-tight">Minha loja</h1><p className="text-sm text-muted-foreground">Acompanhe seus resultados e mantenha sua vitrine atualizada.</p></div>
      {switcher}
      {/* Cabeçalho da loja */}
      <div className="relative flex items-center gap-3 overflow-hidden rounded-[28px] border border-primary/15 bg-gradient-to-br from-primary/10 via-card to-card p-4 sm:gap-4 sm:p-5">
        <Avatar className="h-16 w-16 border border-border/40">
          <AvatarImage src={shop.logo_url ? supabase.storage.from(MEDIA_BUCKET).getPublicUrl(shop.logo_url).data.publicUrl : undefined} className="object-cover" />
          <AvatarFallback className="bg-primary/10 text-primary"><Store className="h-6 w-6" /></AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Sua vitrine</p>
          <p className="truncate text-lg font-extrabold leading-tight">{shop.nome}</p>
          {shop.bio && <p className="mt-0.5 truncate text-sm text-muted-foreground">{shop.bio}</p>}
        </div>
        <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setShopDialogOpen(true)}>Editar</Button>
        <Button variant="ghost" size="sm" className="rounded-xl" onClick={() => navigate(`/marketplace/loja/${shop.id}`)}>Ver</Button>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <StatCard icon={PackageCheck} label="Ativos" value={activeListings} />
        <StatCard icon={Eye} label="Visualizações" value={totalViews} />
        <StatCard icon={Heart} label="Favoritos" value={totalFavorites} />
      </div>

      <div className="relative overflow-hidden rounded-[24px] border border-primary/15 bg-gradient-to-br from-primary/[0.09] via-card to-card p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><TrendingUp className="h-5 w-5" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold">Sua loja está em movimento</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{totalViews > 0 ? "Seus anúncios já receberam " + totalViews + " visualizações. Mantenha fotos e preços atualizados para transformar visitas em conversas." : "Boas fotos, títulos objetivos e preços claros ajudam estudantes a encontrar seus produtos."}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="h-9 rounded-xl bg-background/70 text-xs font-bold" onClick={() => navigate("/marketplace/loja/" + shop.id)}><ExternalLink className="mr-1.5 h-3.5 w-3.5" /> Ver vitrine pública</Button>
          <Button size="sm" className="h-9 rounded-xl text-xs font-bold" onClick={() => { setEditingListing(null); setListingDialogOpen(true); }}><PlusCircle className="mr-1.5 h-3.5 w-3.5" /> Novo anúncio</Button>
        </div>
      </div>

      {/* Anúncios */}
      <div className="flex items-end justify-between gap-3">
        <div><h2 className="text-lg font-black tracking-tight">Seus anúncios</h2><p className="text-xs text-muted-foreground">{listings.length} no total · {activeListings} ativos · {pausedListings} pausados</p></div>
        <Button size="sm" className="gap-1.5 rounded-xl font-bold" onClick={() => { setEditingListing(null); setListingDialogOpen(true); }}>
          <PlusCircle className="h-4 w-4" /> Novo
        </Button>
      </div>

      {listings.length === 0 ? (
        <div className="rounded-[26px] border border-dashed border-border/60 bg-card/60 px-5 py-10 text-center"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><PlusCircle className="h-6 w-6" /></div><p className="font-extrabold">Sua vitrine está vazia</p><p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">Publique seu primeiro anúncio e comece a receber interessados do seu campus.</p><Button className="mt-4 rounded-xl" onClick={() => { setEditingListing(null); setListingDialogOpen(true); }}>Criar primeiro anúncio</Button></div>
      ) : (
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={listingSearch} onChange={(e) => setListingSearch(e.target.value)} placeholder="Buscar nos seus anúncios..." className="h-11 rounded-xl bg-card pl-10" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {([{ id: "all", label: "Todos (" + listings.length + ")" }, { id: "active", label: "Ativos (" + activeListings + ")" }, { id: "paused", label: "Pausados (" + pausedListings + ")" }] as const).map((filter) => (
              <button key={filter.id} type="button" aria-pressed={listingStatus === filter.id} onClick={() => setListingStatus(filter.id)} className={cn("shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors", listingStatus === filter.id ? "border-primary bg-primary text-primary-foreground" : "border-border/60 bg-card text-muted-foreground hover:text-foreground")}>{filter.label}</button>
            ))}
          </div>
          {visibleListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/60 bg-card/60 px-5 py-8 text-center">
              <p className="font-bold">Nenhum anúncio encontrado</p>
              <p className="mt-1 text-xs text-muted-foreground">Tente mudar o filtro ou o termo da busca.</p>
              <Button variant="ghost" size="sm" className="mt-2" onClick={() => { setListingSearch(""); setListingStatus("all"); }}>Limpar busca</Button>
            </div>
          ) : <div className="space-y-2">
          {visibleListings.map((l) => (
            <div key={l.id} className="flex items-center gap-3 rounded-2xl border border-border/50 bg-card p-3 shadow-sm transition-colors hover:border-primary/25 sm:gap-4">
              <button type="button" aria-label={"Ver anúncio " + l.titulo} onClick={() => navigate(`/marketplace/item/${l.id}`)} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted/40 sm:h-[72px] sm:w-[72px]">
                {l.coverUrl && <img src={l.coverUrl} alt="" className="h-full w-full object-cover" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{l.titulo}</p>
                <p className="text-sm font-extrabold text-primary">{formatPreco(l.preco)}</p>
                <p className="mt-0.5 flex items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {l.view_count}</span>
                  <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> {l.favoriteCount}</span>
                  {!l.is_active && <span className="font-bold text-amber-600">Pausado</span>}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon" aria-label={"Editar " + l.titulo} className="h-9 w-9 rounded-xl" onClick={() => { setEditingListing(l); setListingDialogOpen(true); }}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="h-9 rounded-xl px-2 text-xs font-bold" onClick={() => togglePause(l)}>{l.is_active ? <><PauseCircle className="mr-1 h-3.5 w-3.5" /> Pausar</> : <><PlayCircle className="mr-1 h-3.5 w-3.5" /> Reativar</>}</Button>
                <Button variant="ghost" size="icon" aria-label="Excluir anúncio" className="h-9 w-9 rounded-xl text-muted-foreground hover:text-destructive" onClick={() => setDeleteTarget(l)}> <Trash2 className="h-4 w-4" /> </Button>
              </div>
            </div>
          ))}
          </div>}
        </div>
      )}

      <ShopFormDialog open={shopDialogOpen} onOpenChange={setShopDialogOpen} shop={shop} onSaved={setShop} tipo={tipo} />
      <ListingFormDialog open={listingDialogOpen} onOpenChange={setListingDialogOpen} shopId={shop.id} listing={editingListing} onSaved={load} shopTipo={tipo} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir anúncio?</AlertDialogTitle>
            <AlertDialogDescription>Isso remove "{deleteTarget?.titulo}" e suas fotos. Não pode ser desfeito.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Store; label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-border/50 bg-card py-4 shadow-sm">
      <Icon className="h-4 w-4 text-primary" />
      <span className="text-lg font-extrabold leading-none">{value}</span>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  );
}
