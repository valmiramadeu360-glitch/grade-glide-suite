import { Link } from "react-router-dom";
import { Heart, ImageOff, BadgeCheck, Eye, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONDICAO_LABEL, formatPreco, type Listing } from "@/lib/marketplace";

interface Props {
  listing: Listing;
  isFav?: boolean;
  onToggleFav?: () => void;
  showStats?: boolean;
}

export function ListingCard({ listing, isFav, onToggleFav, showStats }: Props) {
  const cover = listing.photos[0];
  return (
    <article className={cn(
      "group relative flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-border/50 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/[0.07]",
      !listing.is_active && "opacity-65",
    )}>
      <Link to={"/marketplace/item/" + listing.id} aria-label={"Ver anúncio: " + listing.titulo} className="relative block aspect-[4/4.5] w-full overflow-hidden bg-muted">
        {cover ? (
          <img src={cover} alt={listing.titulo} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.045]" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground/45">
            <ImageOff className="h-8 w-8" />
            <span className="text-[10px] font-semibold">Sem foto</span>
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
          <div className="flex flex-wrap gap-1.5">
            {!listing.is_active ? (
              <span className="rounded-full border border-border/40 bg-background/90 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground shadow-sm backdrop-blur">Pausado</span>
            ) : listing.condicao ? (
              <span className="rounded-full border border-border/30 bg-background/90 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-foreground shadow-sm backdrop-blur">{CONDICAO_LABEL[listing.condicao]}</span>
            ) : null}
          </div>
          {showStats && <span className="inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-[10px] font-bold text-foreground shadow-sm backdrop-blur"><Eye className="h-3 w-3" />{listing.view_count}</span>}
        </div>
        {onToggleFav && (
          <button type="button" aria-label={isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"} aria-pressed={!!isFav}
            onClick={(event) => { event.preventDefault(); event.stopPropagation(); onToggleFav(); }}
            className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-border/30 bg-background/95 text-muted-foreground shadow-md backdrop-blur transition-all hover:scale-105 hover:text-destructive active:scale-95">
            <Heart className={cn("h-4 w-4 transition-colors", isFav && "fill-destructive text-destructive")} />
          </button>
        )}
      </Link>

      <div className="flex min-h-[116px] flex-1 flex-col gap-1.5 p-3 sm:p-3.5">
        <Link to={"/marketplace/item/" + listing.id} className="group/title min-w-0">
          <p className="text-[15px] font-black leading-tight tracking-tight text-foreground sm:text-base">{formatPreco(listing.preco)}</p>
          <p className="mt-1.5 line-clamp-2 min-h-[2.5em] text-xs font-semibold leading-snug text-foreground/85 transition-colors group-hover/title:text-primary sm:text-sm">{listing.titulo}</p>
        </Link>
        <div className="mt-auto flex min-w-0 items-center justify-between gap-2 border-t border-border/40 pt-2.5">
          {listing.shop ? (
            <Link to={"/marketplace/loja/" + listing.shop.id} onClick={(event) => event.stopPropagation()} className="flex min-w-0 items-center gap-1.5 text-[10px] font-semibold text-muted-foreground transition-colors hover:text-primary sm:text-[11px]">
              <span className="truncate">{listing.shop.nome}</span>
              {listing.shop.is_verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" />}
            </Link>
          ) : <span className="text-[10px] font-medium text-muted-foreground">Comunidade acadêmica</span>}
          <Link to={"/marketplace/item/" + listing.id} aria-label="Ver detalhes" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary">
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
