import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Store } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { IMAGE_EXTENSIONS, MEDIA_BUCKET, sectionOf, type Shop, type ShopTipo } from "@/lib/marketplace";

interface ShopFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shop: Shop | null;
  onSaved: (shop: Shop) => void;
  tipo?: ShopTipo;
}

export function ShopFormDialog({ open, onOpenChange, shop, onSaved, tipo = "produto" }: ShopFormDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [nome, setNome] = useState("");
  const [bio, setBio] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNome(shop?.nome ?? "");
    setBio(shop?.bio ?? "");
    setLogoFile(null);
    setBannerFile(null);
    setLogoPreview(shop?.logo_url ? supabase.storage.from(MEDIA_BUCKET).getPublicUrl(shop.logo_url).data.publicUrl : null);
    setBannerPreview(shop?.banner_url ? supabase.storage.from(MEDIA_BUCKET).getPublicUrl(shop.banner_url).data.publicUrl : null);
  }, [open, shop]);

  useEffect(() => { if (logoPreview?.startsWith("blob:")) return () => URL.revokeObjectURL(logoPreview); }, [logoPreview]);
  useEffect(() => { if (bannerPreview?.startsWith("blob:")) return () => URL.revokeObjectURL(bannerPreview); }, [bannerPreview]);

  function chooseImage(file: File | undefined, kind: "logo" | "banner") {
    if (!file) return;
    if (!(file.type in IMAGE_EXTENSIONS) || file.size > 5 * 1024 * 1024) { toast({ title: "Imagem não aceita", description: "Escolha uma imagem de até 5 MB.", variant: "destructive" }); return; }
    const preview = URL.createObjectURL(file);
    if (kind === "logo") { setLogoFile(file); setLogoPreview(preview); } else { setBannerFile(file); setBannerPreview(preview); }
  }

  async function handleSave() {
    if (!user) return;
    if (nome.trim().length < 2) return toast({ title: "Dê um nome à sua loja", variant: "destructive" });

    setSaving(true);
    const uploadedPaths: string[] = [];
    try {
      let logoPath = shop?.logo_url ?? null;
      let bannerPath = shop?.banner_url ?? null;
      const uploadImage = async (file: File, prefix: string) => {
        const extension = IMAGE_EXTENSIONS[file.type as keyof typeof IMAGE_EXTENSIONS];
        const path = user.id + "/shops/" + prefix + "-" + crypto.randomUUID() + "." + extension;
        const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
        if (error) throw error;
        uploadedPaths.push(path);
        return path;
      };
      if (logoFile) logoPath = await uploadImage(logoFile, "logo");
      if (bannerFile) bannerPath = await uploadImage(bannerFile, "banner");

      const payload = { owner_user_id: user.id, tipo: shop?.tipo ?? tipo, nome: nome.trim(), bio: bio.trim() || null, logo_url: logoPath, banner_url: bannerPath };

      const { data, error } = shop
        ? await supabase.from("shops").update(payload).eq("id", shop.id).select("*").single()
        : await supabase.from("shops").insert(payload).select("*").single();

      if (error) throw error;
      const oldPaths = [logoFile ? shop?.logo_url : null, bannerFile ? shop?.banner_url : null].filter(Boolean) as string[];
      if (oldPaths.length) await supabase.storage.from(MEDIA_BUCKET).remove(oldPaths);
      toast({ title: shop ? "Loja atualizada" : "Loja criada! Agora publique seu primeiro anúncio." });
      onSaved(data as Shop);
      onOpenChange(false);
    } catch (err: unknown) {
      if (uploadedPaths.length) await supabase.storage.from(MEDIA_BUCKET).remove(uploadedPaths);
      toast({ title: "Não foi possível salvar", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[28px] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{shop ? "Editar loja" : `Criar loja de ${sectionOf(tipo).label.toLowerCase()}`}</DialogTitle>
          <DialogDescription>Visível para estudantes da sua universidade.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-3">
            <div className="relative h-28 overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-primary/20 to-muted">
              {bannerPreview && <img src={bannerPreview} alt="Prévia da capa da loja" className="h-full w-full object-cover" />}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-6 text-[10px] font-bold text-white">CAPA DA SUA LOJA</div>
            </div>
            <label className="inline-flex cursor-pointer items-center rounded-xl border border-border/60 bg-card px-3 py-2 text-xs font-bold hover:border-primary/40">
              Escolher imagem de capa
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={(e) => { chooseImage(e.target.files?.[0], "banner"); e.currentTarget.value = ""; }} />
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-border/50 bg-card p-3">
              <Avatar className="h-16 w-16 border border-border/40">
                <AvatarImage src={logoPreview ?? undefined} className="object-cover" />
                <AvatarFallback className="bg-primary/10 text-primary"><Store className="h-6 w-6" /></AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1"><p className="text-sm font-bold">Logo da loja</p><p className="text-xs text-muted-foreground">Uma imagem que identifique sua marca.</p></div>
              <label className="cursor-pointer rounded-xl bg-primary/10 px-3 py-2 text-xs font-bold text-primary">
                Escolher
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { chooseImage(e.target.files?.[0], "logo"); e.currentTarget.value = ""; }} />
              </label>
            </div>
            <p className="text-[11px] text-muted-foreground">Imagens de até 5 MB. A capa e o logo ajudam sua loja a ser reconhecida.</p>
          </div>

          <div className="space-y-1.5">
            <Label>Nome da loja</Label>
            <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Livraria do Pedro" maxLength={60} />
          </div>

          <div className="space-y-1.5">
            <Label>Descrição</Label>
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="O que você vende, horário que costuma responder, etc." maxLength={500} rows={3} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
