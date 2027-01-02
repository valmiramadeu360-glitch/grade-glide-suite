import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { SCHOLARSHIP_KIND_LABEL, useIsAdmin, useScholarships } from "@/hooks/useCampusServices";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ArrowLeft, FileText, Plus, Bookmark, BookmarkCheck, ExternalLink, CalendarClock, Pencil, Power } from "lucide-react";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTenant } from "@/hooks/useTenant";
import { safeOfficialUrl, deadlineExpired } from "@/lib/campusResources";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Tables } from "@/integrations/supabase/types";
export default function CampusScholarships({ manage = false }: { manage?: boolean }) {
  const navigate = useNavigate();
  const isAdmin = useIsAdmin();
  const { calls, savedIds, loading, error, savingId, toggleSave, reload } = useScholarships(manage);
  const { profile } = useTenant(); const client = useQueryClient();
  const [editId,setEditId] = useState<string | null>(null);
  const [saving,setSaving] = useState(false);
  const [universityId,setUniversityId] = useState(profile?.university_id ?? "");
  const [campusId,setCampusId] = useState("all");
  const catalog = useQuery({queryKey:["admin-universities"],enabled:isAdmin,queryFn:async()=>{const {data,error}=await supabase.from("universities").select("id,name").order("name");if(error) throw error;return data ?? [];}});
  const campuses = useQuery({queryKey:["admin-campuses",universityId],enabled:isAdmin && !!universityId,queryFn:async()=>{const {data,error}=await supabase.from("campuses").select("id,name").eq("university_id",universityId).order("name");if(error) throw error;return data ?? [];}});
  const interest = useQuery({queryKey:["admin-scholarship-interest"],enabled:manage && isAdmin,queryFn:async()=>{const {data,error}=await supabase.rpc("admin_scholarship_interest");if(error) throw error;return data ?? [];}});
  const [courseFilter, setCourseFilter] = useState("");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "", organization: "", kind: "bolsa", description: "",
    courses: "", stipend: "", workload_hours: "", deadline: "", official_url: "",
  });

  const filtered = useMemo(() => {
    const q = courseFilter.trim().toLowerCase();
    if (!q) return calls;
    return calls.filter(
      (c) =>
        c.courses.some((course) => course.toLowerCase().includes(q)) ||
        c.title.toLowerCase().includes(q) ||
        (c.organization ?? "").toLowerCase().includes(q),
    );
  }, [calls, courseFilter]);

  function openEditor(call?: Tables<"scholarship_calls">) {
    setEditId(call?.id ?? null);setUniversityId(call?.university_id ?? profile?.university_id ?? "");setCampusId(call?.campus_id ?? "all");
    setForm({title:call?.title ?? "",organization:call?.organization ?? "",kind:call?.kind ?? "bolsa",description:call?.description ?? "",courses:call?.courses.join(", ") ?? "",stipend:call?.stipend?.toString() ?? "",workload_hours:call?.workload_hours?.toString() ?? "",deadline:call?.deadline ?? "",official_url:call?.official_url ?? ""});setCreating(true);
  }
  async function createCall() {
    if(!form.title.trim() || !universityId) return toast.error("Informe título e universidade.");
    if(form.official_url && !safeOfficialUrl(form.official_url)) return toast.error("Informe um link http ou https válido.");
    if((form.stipend && Number(form.stipend)<0) || (form.workload_hours && (!Number.isInteger(Number(form.workload_hours)) || Number(form.workload_hours)<0))) return toast.error("Confira valor e carga horária.");
    setSaving(true);
    try {
      const payload = {university_id:universityId,campus_id:campusId === "all" ? null : campusId,title:form.title.trim(),organization:form.organization.trim() || null,kind:form.kind,description:form.description.trim() || null,courses:form.courses.split(",").map(c=>c.trim()).filter(Boolean),stipend:form.stipend ? Number(form.stipend) : null,workload_hours:form.workload_hours ? Number(form.workload_hours) : null,deadline:form.deadline || null,official_url:safeOfficialUrl(form.official_url)};
      const result = editId ? await supabase.from("scholarship_calls").update(payload).eq("id",editId).select("id").single() : await supabase.from("scholarship_calls").insert(payload).select("id").single();
      if(result.error) throw result.error;
      toast.success("Edital salvo.");setCreating(false);await reload();await Promise.all([client.invalidateQueries({queryKey:["scholarship-detail"]}), client.invalidateQueries({queryKey:["home-highlights"]})]);
    } catch {toast.error("Não foi possível salvar o edital.");} finally {setSaving(false);}
  }
  async function toggleActive(call: Tables<"scholarship_calls">) {
    if(!window.confirm(call.is_active ? "Arquivar este edital?" : "Reativar este edital?")) return;
    setSaving(true);try {const {error}=await supabase.from("scholarship_calls").update({is_active:!call.is_active}).eq("id",call.id).select("id").single();if(error) throw error;await reload();await Promise.all([client.invalidateQueries({queryKey:["scholarship-detail"]}), client.invalidateQueries({queryKey:["home-highlights"]})]);toast.success("Edital atualizado.");}catch{toast.error("Não foi possível atualizar o edital.");}finally{setSaving(false);}
  }

  return (
    <div className="page-stack animate-in fade-in duration-500">
      <header className="flex items-center gap-3">
        {!manage && <Button aria-label="Voltar ao Campus" variant="ghost" size="icon" onClick={() => navigate("/campus")} className="h-14 w-14 shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>}
        <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <FileText className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight truncate">Editais</h1>
          <p className="text-[11px] text-muted-foreground">Bolsas, monitorias e oportunidades</p>
        </div>
        {isAdmin && (
          <Dialog open={creating} onOpenChange={setCreating}>
            <DialogTrigger asChild>
              <Button size="icon" aria-label="Novo edital" onClick={() => openEditor()} className="h-11 w-11 shrink-0">
                <Plus className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-3xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editId ? "Editar edital" : "Novo edital"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Label>Universidade<Select value={universityId} onValueChange={v=>{setUniversityId(v);setCampusId("all");}}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{catalog.data?.map(u=><SelectItem value={u.id} key={u.id}>{u.name}</SelectItem>)}</SelectContent></Select></Label>
                <Label>Campus<Select value={campusId} onValueChange={setCampusId}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Toda a universidade</SelectItem>{campuses.data?.map(c=><SelectItem value={c.id} key={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></Label>
                <div className="space-y-1.5">
                  <Label>Título</Label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Monitoria de Anatomia 2026.2" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Órgão</Label>
                    <Input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} placeholder="PROGRAD" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tipo</Label>
                    <select
                      value={form.kind}
                      onChange={(e) => setForm({ ...form, kind: e.target.value })}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      {Object.entries(SCHOLARSHIP_KIND_LABEL).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Cursos (separados por vírgula)</Label>
                  <Input value={form.courses} onChange={(e) => setForm({ ...form, courses: e.target.value })} placeholder="Medicina, Enfermagem" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label>Valor</Label>
                    <Input type="number" value={form.stipend} onChange={(e) => setForm({ ...form, stipend: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Horas</Label>
                    <Input type="number" value={form.workload_hours} onChange={(e) => setForm({ ...form, workload_hours: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Data de Entrega</Label>
                    <Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Link oficial</Label>
                  <Input value={form.official_url} onChange={(e) => setForm({ ...form, official_url: e.target.value })} placeholder="https://" />
                </div>
                <div className="space-y-1.5">
                  <Label>Descrição</Label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={createCall} disabled={saving || catalog.isError || campuses.isError} className="font-bold">{saving ? "Salvando…" : "Salvar edital"}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </header>

      <Input
        value={courseFilter}
        onChange={(e) => setCourseFilter(e.target.value)}
        placeholder="Filtrar por curso, título ou órgão"
        className="h-11 rounded-2xl"
      />

      {error ? <div role="alert"><p>Não foi possível carregar os editais.</p><Button variant="outline" onClick={()=>void reload()}>Tentar novamente</Button></div> : loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-28 rounded-[24px] bg-muted/40 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="rounded-[24px] border-border/30 shadow-sm">
          <CardContent className="p-8 text-center space-y-2">
            <FileText className="h-8 w-8 mx-auto text-muted-foreground/50" />
            <p className="text-sm font-semibold">Nenhum edital encontrado</p>
            <p className="text-xs text-muted-foreground">Assim que a administração publicar oportunidades, elas aparecem aqui.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((call) => {
            const saved = savedIds.includes(call.id);
            const daysLeft = call.deadline
              ? Math.ceil((new Date(call.deadline).getTime() - Date.now()) / 86400000)
              : null;
            return (
              <Card key={call.id} className="rounded-[24px] border border-border/30 shadow-sm overflow-hidden">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold leading-snug"><Link to={`/campus/scholarships/${call.id}`}>{call.title}</Link></h2>
                      {manage && <><Badge variant="outline">{call.is_active ? "Publicado" : "Arquivado"}</Badge><p className="text-sm text-muted-foreground">{interest.isError ? "Interesse indisponível" : `${interest.data?.find(i=>i.call_id===call.id)?.saves ?? 0} interessados`}</p></>}
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {SCHOLARSHIP_KIND_LABEL[call.kind] ?? call.kind}
                        {call.organization ? ` • ${call.organization}` : ""}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={savingId === call.id}
                      onClick={() => void toggleSave(call.id)}
                      className={cn("h-10 w-10 rounded-2xl shrink-0", saved && "text-primary")}
                      aria-label={saved ? "Remover dos salvos" : "Salvar edital"}
                    >
                      {saved ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
                    </Button>
                  </div>

                  {call.description && <p className="line-clamp-3 text-sm text-muted-foreground leading-relaxed">{call.description}</p>}

                  <div className="flex flex-wrap items-center gap-2">
                    {call.courses.map((course) => (
                      <Badge key={course} variant="secondary" className="rounded-full text-[10px] font-bold border-0">{course}</Badge>
                    ))}
                    {call.stipend != null && (
                      <Badge variant="outline" className="rounded-full text-[10px] font-bold border-border/40">
                        R$ {Number(call.stipend).toLocaleString("pt-BR")}
                      </Badge>
                    )}
                    {call.workload_hours != null && (
                      <Badge variant="outline" className="rounded-full text-[10px] font-bold border-border/40">{call.workload_hours}h</Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    {call.deadline ? (
                      <span
                        className={cn(
                          "text-[11px] font-bold flex items-center gap-1.5",
                          daysLeft != null && daysLeft <= 3 ? "text-destructive" : "text-muted-foreground",
                        )}
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        {!deadlineExpired(call.deadline) ? `Até ${new Date(`${call.deadline}T12:00:00-03:00`).toLocaleDateString("pt-BR")}` : "Prazo encerrado"}
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">Sem prazo informado</span>
                    )}
                    {safeOfficialUrl(call.official_url) && (
                      <a
                        href={safeOfficialUrl(call.official_url) ?? undefined}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1.5"
                      >
                        Edital oficial <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to={`/campus/scholarships/${call.id}`}>Ver detalhes</Link></Button>{manage && <><Button variant="outline" onClick={()=>openEditor(call)}><Pencil />Editar</Button><Button variant="outline" disabled={saving} onClick={()=>void toggleActive(call)}><Power />{call.is_active ? "Arquivar":"Reativar"}</Button></>}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}