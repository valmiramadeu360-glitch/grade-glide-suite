import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Loader2, MessageCircle, Store, UserPlus, UserCheck, Settings2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { mediaUrl, fetchListings, fetchMyFavoriteIds, sectionOf, sellerChatLink, toggleFavorite, type Listing, type Shop } from "@/lib/marketplace";
import { goBackOr } from "@/lib/navigation";

export default function ShopPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const userId = user?.id;
  const { toast } = useToast();
  const navigate = useNavigate();
  const [shop, setShop] = useState<Shop | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(0);
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadShop() {
      if (!id) {
        setShop(null);
        setLoadError("Loja não encontrada.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError(null);
      try {
        const { data, error } = await supabase.from("shops").select("*").eq("id", id).maybeSingle();
        if (error) throw error;
        if (!active) return;

        setShop(data as unknown as Shop | null);
        if (!data) {
          setListings([]);
          setFollowers(0);
          setFollowing(false);
          setFavs(new Set());
          return;
        }

        const [items, followerCount] = await Promise.all([
          fetchListings({ shopId: id }),
          supabase.rpc("shop_follower_count", { _shop_id: id }),
        ]);
        if (!active) return;
        setListings(items);
        if (followerCount.error) {
          console.warn("Não foi possível carregar seguidores da loja:", followerCount.error);
          setFollowers(0);
        } else {
          setFollowers(Number(followerCount.data ?? 0));
        }

        if (userId) {
          const [followResult, favoriteIds] = await Promise.all([
            supabase.from("shop_followers").select("shop_id").eq("shop_id", id).eq("user_id", userId).maybeSingle(),
            fetchMyFavoriteIds(userId).catch(error => {
              console.warn("Não foi possível carregar favoritos:", error);
              return new Set<string>();
            }),
          ]);
          if (!active) return;
          setFollowing(!!followResult.data);
          if (followResult.error) console.warn("Não foi possível verificar se a loja é seguida:", followResult.error);
          setFavs(favoriteIds);
        } else {
          setFollowing(false);
          setFavs(new Set());
        }
      } catch (error) {
        if (!active) return;
        console.error("Erro ao carregar loja:", error);
        setLoadError(error instanceof Error ? error.message : "Não foi possível carregar esta loja.");
        setShop(null);
        setListings([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadShop();
    return () => { active = false; };
  }, [id, userId, retryCount]);

  async function toggleFollow() {
    if (!userId || !shop) return;
    const wasFollowing = following;
    const nextFollowing = !wasFollowing;
    setFollowing(nextFollowing);
    setFollowers(count => Math.max(0, count + (nextFollowing ? 1 : -1)));

    try {
      const { error } = wasFollowing
        ? await supabase.from("shop_followers").delete().eq("shop_id", shop.id).eq("user_id", userId)
        : await supabase.from("shop_followers").insert({ shop_id: shop.id, user_id: userId });
      if (error) throw error;
    } catch (error) {
      setFollowing(wasFollowing);
      setFollowers(count => Math.max(0, count + (wasFollowing ? 1 : -1)));
      toast({ title: "Não foi possível atualizar o acompanhamento", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" });
    }
  }

  async function onFav(lid: string) {
    if (!userId) return;
    const wasFavorite = favs.has(lid);
    setFavs(current => {
      const next = new Set(current);
      if (wasFavorite) next.delete(lid);
      else next.add(lid);
      return next;
    });

    try {
      await toggleFavorite(userId, lid, wasFavorite);
    } catch (error) {
      setFavs(current => {
        const next = new Set(current);
        if (wasFavorite) next.add(lid);
        else next.delete(lid);
        return next;
      });
      toast({ title: "Não foi possível atualizar os favoritos", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" });
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (loadError) return <div className="mx-auto max-w-md space-y-3 py-20 text-center"><p className="font-bold">Não foi possível carregar esta loja</p><p className="text-sm text-muted-foreground">{loadError}</p><Button variant="outline" onClick={() => setRetryCount(count => count + 1)}>Tentar novamente</Button></div>;
  if (!shop) return <div className="py-20 text-center font-bold">Loja não encontrada.</div>;

  const isOwner = shop.owner_user_id === user?.id;
  const section = sectionOf(shop.tipo);

  return (
    <div className="page-stack animate-in fade-in duration-300">
      <Button variant="ghost" onClick={() => goBackOr(navigate, "/marketplace")} className="h-14 rounded-2xl px-3 font-bold">
        <ArrowLeft className="mr-2 h-5 w-5" /> Voltar
      </Button>

      <div className="overflow-hidden rounded-3xl border border-border/40 bg-card">
        <div className="h-32 w-full bg-gradient-to-br from-primary/30 to-primary/5 sm:h-44">
          {shop.banner_url && <img src={mediaUrl(shop.banner_url) ?? undefined} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="space-y-3 p-4 pt-0">
          <div className="-mt-10 flex items-end justify-between gap-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-4 border-card bg-muted">
              {shop.logo_url ? <img src={mediaUrl(shop.logo_url) ?? undefined} alt="" className="h-full w-full object-cover" /> : <Store className="m-5 h-8 w-8 text-muted-foreground" />}
            </div>
            <div className="flex gap-2 pb-1">
              {isOwner ? (
                <Button className="h-11 rounded-2xl font-bold" onClick={() => navigate(`/marketplace/minha-loja?s=${shop.tipo}`)}>
                  <Settings2 className="mr-2 h-4 w-4" /> Gerenciar
                </Button>
              ) : (
                <>
                  <Button variant="outline" size="icon" className="h-11 w-11 rounded-2xl" aria-label="Mensagem" onClick={() => navigate(sellerChatLink(shop.owner_user_id))}>
                    <MessageCircle className="h-5 w-5" />
                  </Button>
                  <Button variant={following ? "outline" : "default"} className="h-11 rounded-2xl font-bold" onClick={toggleFollow}>
                    {following ? <><UserCheck className="mr-2 h-4 w-4" />Seguindo</> : <><UserPlus className="mr-2 h-4 w-4" />Seguir</>}
                  </Button>
                </>
              )}
            </div>
          </div>
          <div>
            <h1 className="flex items-center gap-1.5 text-xl font-black">{shop.nome}{shop.is_verified && <BadgeCheck className="h-5 w-5 text-primary" />}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
              <Badge variant="secondary">{section.label}</Badge>
              {shop.tipo === "restaurante" && <Badge variant={shop.is_open ? "default" : "outline"}>{shop.is_open ? "Aberto agora" : "Fechado"}</Badge>}
              <span>{followers} seguidores</span>
              <span>· {listings.length} itens</span>
            </div>
          </div>
          {shop.bio && <p className="whitespace-pre-wrap text-sm text-foreground/90">{shop.bio}</p>}
          <p className="text-xs text-muted-foreground">Pagamento: {shop.forma_pagamento.map((f) => (f === "pelo_app" ? "pelo app" : "na entrega")).join(" ou ")}</p>
        </div>
      </div>

      {listings.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Esta loja ainda não tem itens à venda.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} isFav={favs.has(l.id)} onToggleFav={isOwner ? undefined : () => onFav(l.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
