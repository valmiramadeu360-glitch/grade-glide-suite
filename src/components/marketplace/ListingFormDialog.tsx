import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ImagePlus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { IMAGE_EXTENSIONS, MEDIA_BUCKET, sectionOf, formatPreco, type Listing, type ListingPhoto, type ShopTipo } from "@/lib/marketplace";

const MAX_FOTOS = 5;
const MAX_FOTO_BYTES = 8 * 1024 * 1024;

interface ExistingPhoto extends ListingPhoto {
  publicUrl: string;
}

interface ListingFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shopId: string;
  /** Presente = editando; ausente = criando novo anúncio. */
  listing?: Listing | null;
  onSaved: () => void;
  shopTipo?: ShopTipo;
}

export function ListingFormDialog({ open, onOpenChange, shopId, listing, onSaved, shopTipo = "produto" }: ListingFormDialogProps) {
  const section = sectionOf(shopTipo);
  const PRODUTO_CATEGORIAS = section.categories;
  const isProduto = shopTipo === "produto";
  const { user } = useAuth();
  const { toast } = useToast();

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [categoria, setCategoria] = useState<string>("");
  const [condicao, setCondicao] = useState<string>("usado");
  const [existingPhotos, setExistingPhotos] = useState<ExistingPhoto[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newFilePreviews, setNewFilePreviews] = useState<string[]>([]);
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const isEditing = !!listing;

  useEffect(() => {
    if (!open) return;

    let active = true;
    setTitulo(listing?.titulo ?? "");
    setDescricao(listing?.descricao ?? "");
    setPreco(listing?.preco != null ? String(listing.preco) : "");
    setCategoria(listing?.categoria ?? PRODUTO_CATEGORIAS[0]);
    setCondicao(listing?.condicao ?? "usado");
    setNewFiles([]);
    setRemovedPhotoIds([]);
    setExistingPhotos([]);

    if (listing) {
      void supabase
        .from("listing_photos")
        .select("*")
        .eq("listing_id", listing.id)
        .order("ordem")
        .then(({ data, error }) => {
          if (!active) return;
          if (error) {
            toast({ title: "Não foi possível carregar as fotos", description: error.message, variant: "destructive" });
            return;
          }
          setExistingPhotos((data ?? []).map((photo: ListingPhoto) => ({
            ...photo,
            publicUrl: supabase.storage.from(MEDIA_BUCKET).getPublicUrl(photo.url).data.publicUrl,
          })));
        });
    }

    return () => { active = false; };
  }, [open, listing, PRODUTO_CATEGORIAS, toast]);

  const totalFotos = existingPhotos.length - removedPhotoIds.length + newFiles.length;

  useEffect(() => {
    const urls = newFiles.map((file) => URL.createObjectURL(file));
    setNewFilePreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [newFiles]);

  function handleFilesChosen(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files);
    const valid = selected.filter((file) => file.type in IMAGE_EXTENSIONS && file.size <= MAX_FOTO_BYTES);
    if (valid.length !== selected.length) {
      toast({
        title: "Algumas imagens não foram aceitas",
        description: "Envie apenas imagens de até 8 MB cada.",
        variant: "destructive",
      });
    }
    const restantes = MAX_FOTOS - totalFotos;
    if (restantes <= 0) {
      toast({ title: `Máximo de ${MAX_FOTOS} fotos por anúncio` });
      return;
    }
    if (valid.length > restantes) {
      toast({ title: `Limite de ${MAX_FOTOS} fotos por anúncio`, description: `Você pode adicionar mais ${restantes} foto(s).` });
    }
    setNewFiles((prev) => [...prev, ...valid.slice(0, restantes)]);
  }

  async function handleSave() {
    if (!user) return;
    if (titulo.trim().length < 2) return toast({ title: "Dê um título ao anúncio", variant: "destructive" });
    if (totalFotos === 0) return toast({ title: "Adicione pelo menos 1 foto", variant: "destructive" });

    const parsedPrice = preco.trim() ? Number(preco.replace(",", ".")) : null;
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
      return toast({ title: "Informe um preço válido", variant: "destructive" });
    }

    setSaving(true);
    let createdListingId: string | null = null;
    let listingId: string | undefined = listing?.id;
    const uploadedPaths: string[] = [];
    try {
      const payload = {
        shop_id: shopId,
        tipo: section.listingTipo,
        titulo: titulo.trim(),
        descricao: descricao.trim() || null,
        preco: parsedPrice,
        categoria,
        condicao: isProduto ? condicao : null,
      };

      if (listingId) {
        const { error } = await supabase.from("listings").update(payload).eq("id", listingId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("listings").insert(payload).select("id").single();
        if (error) throw error;
        listingId = data.id;
        createdListingId = data.id;
      }

      // Mantém as fotos antigas até que todos os novos uploads sejam concluídos.
      const retainedPhotos = existingPhotos.filter(photo => !removedPhotoIds.includes(photo.id));
      const ordemBase = retainedPhotos.length ? Math.max(...retainedPhotos.map(photo => photo.ordem)) + 1 : 0;
      for (let i = 0; i < newFiles.length; i++) {
        const file = newFiles[i];
        const extension = IMAGE_EXTENSIONS[file.type as keyof typeof IMAGE_EXTENSIONS];
        const path = `${user.id}/listings/${listingId}/${crypto.randomUUID()}.${extension}`;
        const { error: upErr } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
          contentType: file.type,
          upsert: false,
        });
        if (upErr) throw upErr;
        uploadedPaths.push(path);
        const { error: photoError } = await supabase.from("listing_photos").insert({
          listing_id: listingId,
          url: path,
          ordem: ordemBase + i,
        });
        if (photoError) throw photoError;
      }

      // Remove os registros antigos em uma única operação após todos os novos uploads.
      if (removedPhotoIds.length) {
        const photosToRemove = existingPhotos.filter(photo => removedPhotoIds.includes(photo.id));
        const { error: deleteError } = await supabase
          .from("listing_photos")
          .delete()
          .in("id", removedPhotoIds);
        if (deleteError) throw deleteError;

        const pathsToRemove = photosToRemove.map(photo => photo.url);
        if (pathsToRemove.length) {
          const { error: storageError } = await supabase.storage.from(MEDIA_BUCKET).remove(pathsToRemove);
          if (storageError) console.warn("Não foi possível remover algumas fotos antigas:", storageError);
        }
      }

      toast({ title: isEditing ? "Anúncio atualizado" : "Anúncio publicado" });
      onSaved();
      onOpenChange(false);
    } catch (err: unknown) {
      if (listingId && uploadedPaths.length) {
        await supabase.from("listing_photos").delete().eq("listing_id", listingId).in("url", uploadedPaths);
        await supabase.storage.from(MEDIA_BUCKET).remove(uploadedPaths);
      }
      if (createdListingId) {
        const { error: rollbackError } = await supabase.from("listings").delete().eq("id", createdListingId);
        if (rollbackError) console.error("Falha ao desfazer anúncio incompleto:", rollbackError);
      }
      toast({ title: "Não foi possível salvar", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-[28px] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar anúncio" : "Novo anúncio"}</DialogTitle>
          <DialogDescription>Monte um anúncio claro e atraente para os estudantes da sua universidade.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <section className="space-y-3 rounded-2xl border border-border/50 bg-card/60 p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div><p className="text-sm font-extrabold">1. Fotos do anúncio</p><p className="text-xs text-muted-foreground">A primeira foto será a capa que aparece na vitrine.</p></div>
              <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold text-primary">{totalFotos}/{MAX_FOTOS}</span>
            </div>
            <div className="flex flex-wrap gap-2">
            {existingPhotos.filter((p) => !removedPhotoIds.includes(p.id)).map((p) => (
              <div key={p.id} className="relative h-20 w-20 overflow-hidden rounded-xl border border-border/40">
                <img src={p.publicUrl} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => setRemovedPhotoIds((r) => [...r, p.id])} className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-background/90">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {newFiles.map((f, i) => (
              <div key={i} className="relative h-20 w-20 overflow-hidden rounded-xl border border-border/40">
                <img src={newFilePreviews[i]} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => setNewFiles((arr) => arr.filter((_, idx) => idx !== i))} className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-background/90">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {totalFotos < MAX_FOTOS && (
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border/60 text-muted-foreground hover:bg-muted/40">
                <ImagePlus className="h-5 w-5" />
                <span className="text-[10px] font-semibold">Adicionar</span>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple className="hidden" onChange={(e) => { handleFilesChosen(e.target.files); e.currentTarget.value = ""; }} />
              </label>
            )}
            </div>
            <p className="text-[10px] text-muted-foreground">Imagens de até 8 MB cada. Prefira fotos nítidas, com boa iluminação e mostrando o produto real.</p>
          </section>

          <section className="space-y-3 rounded-2xl border border-border/50 bg-card/60 p-3 sm:p-4">
            <div><p className="text-sm font-extrabold">2. Informações principais</p><p className="text-xs text-muted-foreground">Um bom título ajuda as pessoas a encontrar seu anúncio.</p></div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2"><Label>Título</Label><span className="text-[10px] text-muted-foreground">{titulo.length}/80</span></div>
              <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Livro de Cálculo I — seminovo" maxLength={80} />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2"><Label>Descrição</Label><span className="text-[10px] text-muted-foreground">{descricao.length}/2000</span></div>
              <Textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Conte o estado, diferenciais, o que está incluso e como combinar a entrega ou atendimento." maxLength={2000} rows={4} />
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border border-border/50 bg-card/60 p-3 sm:p-4">
            <div><p className="text-sm font-extrabold">3. Preço e categoria</p><p className="text-xs text-muted-foreground">Essas informações ajudam a organizar os resultados.</p></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Preço (R$)</Label>
              <Input value={preco} onChange={(e) => setPreco(e.target.value)} inputMode="decimal" placeholder="Vazio = a combinar" />
            </div>
            {isProduto && <div className="space-y-1.5">
              <Label>Condição</Label>
              <Select value={condicao} onValueChange={setCondicao}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="novo">Novo</SelectItem>
                  <SelectItem value="usado">Usado</SelectItem>
                  <SelectItem value="seminovo">Seminovo</SelectItem>
                </SelectContent>
              </Select>
            </div>}
          </div>

          <div className="space-y-1.5">
            <Label>Categoria</Label>
            <Select value={categoria} onValueChange={setCategoria}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PRODUTO_CATEGORIAS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          </section>

          <div className="rounded-2xl border border-primary/15 bg-primary/[0.045] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0"><p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Prévia do anúncio</p><p className="mt-1 truncate text-sm font-bold">{titulo.trim() || "Título do seu anúncio"}</p></div>
              <p className="shrink-0 text-base font-black text-primary">{preco.trim() && Number.isFinite(Number(preco.replace(",", "."))) ? formatPreco(Number(preco.replace(",", "."))) : "A combinar"}</p>
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">{totalFotos} foto(s) · {categoria || "Categoria não selecionada"}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : isEditing ? "Salvar alterações" : "Publicar anúncio"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
