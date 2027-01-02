import { supabase } from "@/integrations/supabase/client";

export const NEWS_BUCKET = "post-media";

export const JOURNAL_CATEGORIES = [
  { value: "institucional", label: "Oficial / Institucional" },
  { value: "centro_academico", label: "Centro Acadêmico / D.A." },
  { value: "curso", label: "Curso & Liga Acadêmica" },
  { value: "cultura", label: "Cultura & Eventos" },
  { value: "opiniao", label: "Opinião & Debate" },
  { value: "ciencia", label: "Ciência & Pesquisa" },
  { value: "radio", label: "Rádio / Podcast" },
] as const;

export const ARTICLE_CATEGORIES = [
  "Campus",
  "Editais & Bolsas",
  "Ciência",
  "Cultura",
  "Opinião",
  "Esportes",
  "Política Estudantil",
  "Entrevista",
] as const;

export const JOURNAL_STATUS_LABEL: Record<string, string> = {
  pending: "Em análise",
  approved: "Aprovado",
  rejected: "Recusado",
  suspended: "Suspenso",
};

export const EDITORIAL_TERMS = [
  "Não publicarei informações falsas, boatos ou conteúdo manipulado (fake news).",
  "Checarei fontes e corrigirei publicamente erros quando identificados.",
  "Não publicarei difamação, discurso de ódio, assédio ou exposição de dados pessoais.",
  "Respeitarei direitos autorais de textos, fotos e marcas.",
  "Entendo que o EduConect pode suspender ou remover o perfil do jornal em caso de descumprimento.",
];

export function categoryLabel(v?: string | null) {
  return JOURNAL_CATEGORIES.find((c) => c.value === v)?.label ?? "Jornal";
}

export function normalizeHandle(raw: string) {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 30);
}

/** Estimativa de leitura: ~200 palavras por minuto, mínimo 1. */
export function readMinutes(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Comprime no dispositivo (JPEG/WebP, lado máx. 1600px) antes de enviar. */
async function compress(file: File, max = 1600): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const context = canvas.getContext("2d");
  if (!context) { bmp.close(); throw new Error("Não foi possível preparar a imagem."); }
  context.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return await new Promise((res) => canvas.toBlob((b) => res(b ?? file), "image/webp", 0.85));
}

export async function uploadNewsImage(userId: string, file: File) {
  const blob = await compress(file);
  const path = `${userId}/news/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const { error } = await supabase.storage.from(NEWS_BUCKET).upload(path, blob, { contentType: "image/webp" });
  if (error) throw error;
  return supabase.storage.from(NEWS_BUCKET).getPublicUrl(path).data.publicUrl;
}

export type ArticleBlock =
  | { type: "h"; text: string }
  | { type: "quote"; text: string }
  | { type: "img"; url: string }
  | { type: "list"; items: string[] }
  | { type: "p"; text: string };

/** Formato leve: "## " intertítulo, "> " citação, "- " lista, "![](url)" imagem. */
export function parseArticle(content: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  for (const chunk of content.split(/\n{2,}/)) {
    const t = chunk.trim();
    if (!t) continue;
    const img = t.match(/^!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)$/);
    if (img) blocks.push({ type: "img", url: img[1] });
    else if (t.startsWith("## ")) blocks.push({ type: "h", text: t.slice(3) });
    else if (t.startsWith("> ")) blocks.push({ type: "quote", text: t.replace(/^> ?/gm, "") });
    else if (t.split("\n").every((l) => l.trim().startsWith("- ")))
      blocks.push({ type: "list", items: t.split("\n").map((l) => l.trim().slice(2)) });
    else blocks.push({ type: "p", text: t });
  }
  return blocks;
}

export function plainExcerpt(content: string, len = 180) {
  const txt = content
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/^(## |> |- )/gm, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return txt.length > len ? txt.slice(0, len).trimEnd() + "…" : txt;
}

export interface Journal {
  id: string;
  name: string;
  handle: string | null;
  description: string | null;
  category: string | null;
  editorial_line: string | null;
  purpose: string | null;
  team_note: string | null;
  logo_url: string | null;
  banner_url: string | null;
  accent_color: string | null;
  status: string;
  scope: string;
  member_count: number;
  created_by: string | null;
  review_note: string | null;
  created_at: string;
}

export interface Article {
  id: string;
  channel_id: string;
  author_id: string;
  title: string;
  subtitle: string | null;
  content: string;
  cover_url: string | null;
  category: string | null;
  status: string;
  read_minutes: number;
  like_count: number;
  pinned: boolean;
  published_at: string;
  news_channels?: Pick<Journal, "id" | "name" | "handle" | "logo_url" | "scope"> | null;
}

export const ARTICLE_SELECT = "*, news_channels(id, name, handle, logo_url, scope)";

export interface NewsAudience {
  university_id: string | null;
  campus_id: string | null;
  course_id: string | null;
}

/** Discovery never includes drafts, inactive journals or another academic audience. */
export function newsAudienceFilter(audience: NewsAudience) {
  const scopes = ["scope.eq.university"];
  if (audience.campus_id) scopes.push(`and(scope.eq.campus,campus_id.eq.${audience.campus_id})`);
  if (audience.course_id) scopes.push(`and(scope.eq.course,course_id.eq.${audience.course_id})`);
  return scopes.join(",");
}

export function publishedNewsQuery(audience: NewsAudience, now = new Date()) {
  return supabase.from("news_posts")
    .select("*, news_channels!inner(id,name,handle,logo_url,scope)")
    .eq("status", "published")
    .lte("published_at", now.toISOString())
    .eq("news_channels.status", "approved")
    .eq("news_channels.is_active", true)
    .eq("news_channels.university_id", audience.university_id ?? "00000000-0000-0000-0000-000000000000")
    .or(newsAudienceFilter(audience), { referencedTable: "news_channels" })
    .order("published_at", { ascending: false })
    .order("id", { ascending: false });
}

export interface ChannelMember {
  channel_id: string;
  user_id: string;
  role: "editor_in_chief" | "writer";
  created_at: string;
  profile?: { full_name: string | null; avatar_url: string | null; course?: string | null } | null;
}

/** Jornal(is) em que o usuário é fundador ou faz parte da equipe (qualquer status). */
export async function fetchMyJournals(userId: string): Promise<Journal[]> {
  const { data: memberships, error: membershipsError } = await (supabase as any)
    .from("news_channel_members")
    .select("channel_id")
    .eq("user_id", userId);
  if (membershipsError) throw membershipsError;

  const memberChannelIds = (((memberships as any[]) ?? []).map((m: any) => m.channel_id));

  // Busca jornais onde é membro OU onde é o criador
  let query = (supabase as any).from("news_channels").select("*");
  if (memberChannelIds.length > 0) {
    query = query.or(`id.in.(${memberChannelIds.join(",")}),created_by.eq.${userId}`);
  } else {
    query = query.eq("created_by", userId);
  }

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Journal[];
}

export async function fetchJournalTeam(channelId: string): Promise<ChannelMember[]> {
  const { data: members } = await (supabase as any)
    .from("news_channel_members")
    .select("channel_id, user_id, role, created_at")
    .eq("channel_id", channelId);

  const rows = ((members as unknown) ?? []) as ChannelMember[];
  if (rows.length === 0) return [];

  const userIds = rows.map((r) => r.user_id);
  const { data: profiles } = await supabase
    .from("profiles")
    .select("user_id, full_name, avatar_url, course")
    .in("user_id", userIds);

  const map = new Map(((profiles as any[]) ?? []).map((p: any) => [p.user_id, p]));
  return rows.map((r) => ({
    ...r,
    profile: map.get(r.user_id) || null,
  }));
}

export async function inviteWriter(channelId: string, targetUserId: string) {
  const { error } = await (supabase as any).rpc("invite_news_writer", {
    _channel_id: channelId,
    _target_user_id: targetUserId,
  });
  if (error) throw error;
}

export async function reviewJournal(
  channelId: string,
  status: "approved" | "rejected" | "suspended",
  note?: string
) {
  const { error } = await (supabase as any).rpc("review_journal", {
    _channel_id: channelId,
    _status: status,
    _note: note || null,
  });
  if (error) throw error;
}

export async function fetchPendingJournals(): Promise<Journal[]> {
  const { data } = await (supabase as any)
    .from("news_channels")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  return (data ?? []) as Journal[];
}

export async function toggleArticleLike(postId: string, userId: string, liked: boolean) {
  const { error } = liked
    ? await (supabase as any)
        .from("news_post_likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", userId)
    : await (supabase as any)
        .from("news_post_likes")
        .insert({ post_id: postId, user_id: userId });
  if (error) throw error;
}

export async function toggleJournalFollow(channelId: string, userId: string, following: boolean) {
  const { error } = following
    ? await (supabase as any)
        .from("news_subscriptions")
        .delete()
        .eq("channel_id", channelId)
        .eq("user_id", userId)
    : await (supabase as any)
        .from("news_subscriptions")
        .insert({ channel_id: channelId, user_id: userId });
  if (error) throw error;
}
