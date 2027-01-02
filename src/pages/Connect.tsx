import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTenant } from "@/hooks/useTenant";
import { useInfiniteQuery, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { queryKeys, PAGE_SIZE } from "@/lib/queryKeys";
import { groupVibes } from "@/lib/vibeGroups";
import { rankFeedPosts } from "@/lib/feedRanking";
import { PullToRefreshIndicator } from "@/components/PullToRefreshIndicator";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";

import {
  Globe, Heart, MessageSquare, MoreHorizontal, Image as ImageIcon, FileText, Video,
  Send, Loader2, Trash2, Download, Bookmark, Share2, X, Plus, Newspaper, PenLine,
  ExternalLink, Pin, Store, Check, UploadCloud, Search, ShoppingBag, Tag, ChevronRight, CheckCircle2,
  Smile, Link as LinkIcon, CalendarDays, MapPin, Sparkles, Brain,
  UserPlus, Users, Eye, Flag, ImagePlus, Camera, Clock, ArrowUpRight, Edit3, Save,
  AlertCircle, Info, Megaphone, GraduationCap, BookOpen, BriefcaseBusiness, Trophy,
  MessageCircle, Paperclip, AtSign, Hash, SlidersHorizontal, Filter, RefreshCw,
  Building2, ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { FeedVideo } from "@/components/feed/FeedVideo";
import { HomeHighlights } from "@/components/feed/HomeHighlights";
import { useHomeHighlights } from "@/hooks/useHomeHighlights";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { toast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

type FeedMode = "for-you" | "trending" | "university" | "course";

type MediaType = "text" | "image" | "video" | "document" | "poll";

interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  course: string | null;
  course_id?: string | null;
  university_id?: string | null;
}

interface Post {
  id: string;
  user_id: string;
  content: string;
  title?: string | null;
  created_at: string;
  updated_at?: string | null;
  media_url?: string | null;
  media_urls?: string[] | null;
  video_url?: string | null;
  document_url?: string | null;
  tag?: string | null;
  price?: number | null;
  original_price?: number | null;
  is_sold?: boolean;
  event_at?: string | null;
  event_location?: string | null;
  likes_count: number;
  comments_count: number;
  user_liked?: boolean;
  user_saved?: boolean;
  author_badge?: string | null;
  university_id?: string | null;
  community_id?: string | null;
  profiles?: Profile | null;
}

interface Vibe {
  id: string;
  user_id: string;
  content: string;
  media_url?: string | null;
  created_at: string;
  profiles?: Profile | null;
}

interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: Profile | null;
}

const ACADEMIC_TAGS = [
  "Geral", "Dúvida", "Oportunidade", "Evento", "Acadêmico",
  "Estágio", "Pesquisa", "Extensão", "Monitoria", "Aviso",
];

const MARKET_TAGS = ["Venda", "Compra", "Serviço", "Troca", "Doação"];
const POST_FILE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif",
  "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov",
  "application/pdf": "pdf", "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
};

const ROLE_BADGES: Record<string, { label: string; icon: LucideIcon }> = {
  professor: { label: "Professor", icon: GraduationCap },
  university_official: { label: "Institucional", icon: Building2 },
  admin: { label: "Admin", icon: ShieldCheck },
  journalist: { label: "Jornalista", icon: Newspaper },
};

const POST_CATEGORY_ICONS: Record<string, LucideIcon> = {
  Geral: Globe,
  Dúvida: MessageCircle,
  Oportunidade: BriefcaseBusiness,
  Evento: CalendarDays,
  Acadêmico: BookOpen,
  Estágio: BriefcaseBusiness,
  Pesquisa: Search,
  Extensão: Users,
  Monitoria: GraduationCap,
  Aviso: Megaphone,
  Venda: ShoppingBag,
  Compra: ShoppingBag,
  Serviço: BriefcaseBusiness,
  Troca: Tag,
  Doação: Heart,
};

export default function Connect() {
  const { user } = useAuth();
  const userId = user?.id;
  const userIdRef = useRef(userId);
  userIdRef.current = userId;
  const commentsRequestRef = useRef(0);
  const { university } = useTenant();
  const queryClient = useQueryClient();
  const scope = queryKeys.scope(user?.id, university?.id);
  const postsKey = ["feed", ...scope, "posts"] as const;
  const vibesKey = ["feed", ...scope, "vibes"] as const;
  const communityMembershipsQuery = useQuery({
    queryKey: ["feed", ...scope, "community-memberships"],
    queryFn: async ({ signal }) => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("community_members")
        .select("community_id")
        .eq("user_id", user.id)
        .abortSignal(signal);
      if (signal.aborted) throw error ?? new DOMException("Request aborted", "AbortError");
      if (error) {
        console.warn("Não foi possível carregar comunidades seguidas para o feed:", error);
        return [];
      }
      return (data ?? []).map(item => item.community_id);
    },
    enabled: !!user && !!university,
    staleTime: 60_000,
  });
  const followingQuery = useQuery({
    queryKey: ["feed", ...scope, "following"],
    queryFn: async ({ signal }) => {
      if (!user) return [];
      const [current, legacy] = await Promise.all([
        supabase.from("follows").select("following_id").eq("follower_id", user.id).abortSignal(signal),
        supabase.from("followers").select("following_id").eq("follower_id", user.id).abortSignal(signal),
      ]);
      if (signal.aborted) throw current.error ?? legacy.error ?? new DOMException("Request aborted", "AbortError");
      if (current.error && legacy.error) {
        console.warn("Não foi possível carregar conexões para o feed:", current.error);
        return [];
      }
      return [...new Set([
        ...(current.data ?? []).map(item => item.following_id),
        ...(legacy.data ?? []).map(item => item.following_id).filter((id): id is string => Boolean(id)),
      ])];
    },
    enabled: !!user && !!university,
    staleTime: 60_000,
  });
  const communityIds = useMemo(() => new Set(communityMembershipsQuery.data ?? []), [communityMembershipsQuery.data]);
  const followingIds = useMemo(() => new Set(followingQuery.data ?? []), [followingQuery.data]);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [feedMode, setFeedMode] = useState<FeedMode>("for-you");

  const postsQuery = useInfiniteQuery({
    queryKey: postsKey,
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => fetchPosts(pageParam, signal),
    getNextPageParam: (lastPage, pages) => lastPage.length === PAGE_SIZE ? pages.length * PAGE_SIZE : undefined,
    enabled: !!user && !!university,
  });
  const posts = useMemo(() => postsQuery.data?.pages.flat() ?? [], [postsQuery.data]);
  function setPosts(update: (current: Post[]) => Post[]) {
    queryClient.setQueryData<InfiniteData<Post[]>>(postsKey, current => current ? {
      ...current, pages: current.pages.map(page => update(page)),
    } : current);
  }
  const vibesQuery = useQuery({ queryKey: vibesKey, queryFn: ({ signal }) => fetchVibes(signal), enabled: !!user && !!university });
  const [vibeNow, setVibeNow] = useState(Date.now);
  const vibeGroups = useMemo(() => groupVibes(vibesQuery.data ?? [], vibeNow), [vibesQuery.data, vibeNow]);
  const myVibeGroup = vibeGroups.find(group => group.userId === user?.id);
  const [comments, setComments] = useState<Comment[]>([]);

  const loading = postsQuery.isPending;
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsLoadError, setCommentsLoadError] = useState(false);
  const [deletingCommentIds, setDeletingCommentIds] = useState<Set<string>>(() => new Set());
  const [commentSending, setCommentSending] = useState(false);
  const [pendingLikeIds, setPendingLikeIds] = useState<Set<string>>(() => new Set());
  const [posting, setPosting] = useState(false);

  const [composerOpen, setComposerOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [viewingVibe, setViewingVibe] = useState<Vibe | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const [newContent, setNewContent] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<MediaType>("text");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [eventAt, setEventAt] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [isVibe, setIsVibe] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [commentText, setCommentText] = useState("");
  const showSavedOnly = searchParams.get("saved") === "1";
  const highlights = useHomeHighlights(!showSavedOnly);
  const [searchTerm, setSearchTerm] = useState("");

  const [myRoles, setMyRoles] = useState<string[]>([]);
  const [myAvatar, setMyAvatar] = useState<string | null>(null);
  const [myProfile, setMyProfile] = useState<Profile | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const ptr = usePullToRefresh(() => Promise.all([
    loadPosts(), loadVibes(),
    ...(!showSavedOnly ? [highlights.events.refetch(), highlights.scholarships.refetch(), highlights.news.refetch()] : []),
  ]));

  const filteredPosts = useMemo(() => {
    let result = [...posts];
    if (showSavedOnly) result = result.filter((post) => post.user_saved);

    if (searchTerm.trim()) {
      const term = searchTerm.toLocaleLowerCase("pt-BR").trim();
      result = result.filter((post) =>
        [post.content, post.title, post.tag, post.profiles?.full_name]
          .some((value) => value?.toLocaleLowerCase("pt-BR").includes(term))
      );
    }

    return rankFeedPosts(result, {
      universityId: myProfile?.university_id ?? university?.id ?? null,
      courseId: myProfile?.course_id ?? null,
      communityIds,
      followingIds,
    }, feedMode);
  }, [posts, showSavedOnly, searchTerm, feedMode, myProfile, university?.id, communityIds, followingIds]);

  useEffect(() => {
    const postId = searchParams.get("post");
    if (postId && posts.length > 0) {
      const post = posts.find((item) => item.id === postId);
      if (post) {
        setSelectedPost(post);
        setCommentsOpen(true);
      }
    }
  }, [searchParams, posts]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    };
  }, [previewUrls]);

  async function fetchProfilesByIds(ids: string[]) {
    const uniqueIds = [...new Set(ids)].filter(Boolean);
    if (!uniqueIds.length) return new Map<string, Profile>();

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url, course, course_id, university_id")
      .in("id", uniqueIds);

    if (error) {
      console.error("Erro ao carregar autores:", error);
      return new Map<string, Profile>();
    }

    return new Map<string, Profile>((data ?? []).map((profile) => [profile.id, profile]));
  }

  const loadProfile = useCallback(async () => {
    if (!userId) return;
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, course, course_id, university_id")
        .eq("id", userId)
        .maybeSingle();

      if (error) throw error;
      if (userIdRef.current !== userId) return;
      setMyAvatar(data?.avatar_url ?? null);
      setMyProfile(data ?? null);
    } catch (error) {
      console.error("Erro ao carregar perfil:", error);
    }
  }, [userId]);

  const loadRoles = useCallback(async () => {
    if (!userId) return;
    try {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);

      if (error) throw error;
      if (userIdRef.current !== userId) return;
      setMyRoles(data?.map((item) => item.role) ?? []);
    } catch (error) {
      console.error("Erro ao carregar permissões:", error);
    }
  }, [userId]);

  useEffect(() => {
    setMyAvatar(null);
    setMyProfile(null);
    setMyRoles([]);
    if (!userId) return;
    void loadProfile();
    void loadRoles();
  }, [userId, university?.id, loadProfile, loadRoles]);

  async function loadPosts() {
    return queryClient.invalidateQueries({ queryKey: postsKey });
  }

  async function fetchPosts(offset: number, signal: AbortSignal): Promise<Post[]> {
    if (!user) return [];
    let profilesById = new Map<string, Profile>();
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("id,user_id,content,title,created_at,updated_at,media_url,media_urls,video_url,document_url,tag,price,original_price,is_sold,event_at,event_location,university_id,community_id")
        .or("tag.neq.Vibe,tag.is.null")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1)
        .abortSignal(signal);

      if (error) throw error;

      const postList = data ?? [];
      const postIds = postList.map((post) => post.id);

      let likedIds = new Set<string>();
      let savedIds = new Set<string>();
      const likesByPost = new Map<string, number>();
      const commentsByPost = new Map<string, number>();

      if (postIds.length) {
        const [likesResult, savesResult, engagementResult, profilesResult] =
          await Promise.all([
            supabase.from("post_likes").select("post_id").eq("user_id", user.id).in("post_id", postIds),
            supabase.from("saved_posts").select("post_id").eq("user_id", user.id).in("post_id", postIds),
            supabase.rpc("get_post_engagement_counts", { _post_ids: postIds }),
            fetchProfilesByIds(postList.map((post) => post.user_id)),
          ]);

        // Falhas nas consultas auxiliares não devem derrubar a timeline.
        if (likesResult.error) console.warn("Não foi possível consultar curtidas:", likesResult.error);
        else likedIds = new Set(likesResult.data?.map((item) => item.post_id) ?? []);
        if (savesResult.error) console.warn("Não foi possível consultar salvos:", savesResult.error);
        else savedIds = new Set(savesResult.data?.map((item) => item.post_id) ?? []);

        if (engagementResult.error) {
          // Compatibilidade durante a janela em que a migration do RPC ainda não foi aplicada.
          console.warn("Agregador de engajamento indisponível; usando contagem compatível:", engagementResult.error);
          const [likesCountResult, commentsCountResult] = await Promise.all([
            supabase.from("post_likes").select("post_id").in("post_id", postIds),
            supabase.from("post_comments").select("post_id").in("post_id", postIds),
          ]);
          if (likesCountResult.error) throw likesCountResult.error;
          if (commentsCountResult.error) throw commentsCountResult.error;
          (likesCountResult.data ?? []).forEach(item => {
            likesByPost.set(item.post_id, (likesByPost.get(item.post_id) ?? 0) + 1);
          });
          (commentsCountResult.data ?? []).forEach(item => {
            commentsByPost.set(item.post_id, (commentsByPost.get(item.post_id) ?? 0) + 1);
          });
        } else {
          (engagementResult.data ?? []).forEach(item => {
            likesByPost.set(item.post_id, Number(item.likes_count));
            commentsByPost.set(item.post_id, Number(item.comments_count));
          });
        }

        profilesById = profilesResult;
      }

      const normalized = postList.map((post) => ({
        ...post,
        likes_count: likesByPost.get(post.id) ?? 0,
        comments_count: commentsByPost.get(post.id) ?? 0,
        user_liked: likedIds.has(post.id),
        user_saved: savedIds.has(post.id),
        profiles: profilesById.get(post.user_id) ?? null,
      }));

      return normalized;
    } catch (error) {
      // Trocar de aba cancela consultas antigas; não é uma falha para o estudante.
      if (signal.aborted) throw error;
      console.error("Erro ao carregar posts:", error);
      toast({
        title: "Não foi possível carregar o feed",
        description: "Tente atualizar a página.",
        variant: "destructive",
      });
      throw error;
    }
  }

  async function loadVibes() {
    return queryClient.invalidateQueries({ queryKey: vibesKey });
  }

  async function fetchVibes(signal: AbortSignal): Promise<Vibe[]> {
    if (!user) return [];
    try {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from("posts")
        .select("id,user_id,content,media_url,created_at")
        .eq("tag", "Vibe")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .abortSignal(signal);

      if (error) throw error;

      const vibeList = data ?? [];
      const profiles = await fetchProfilesByIds(vibeList.map((vibe) => vibe.user_id));
      return vibeList.map((vibe) => ({ ...vibe, profiles: profiles.get(vibe.user_id) ?? null }));
    } catch (error) {
      if (signal.aborted) throw error;
      console.error("Erro ao carregar Vibes:", error);
      throw error;
    }
  }

  useEffect(() => {
    const timer = window.setInterval(() => setVibeNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  function openComposer(vibe = false) {
    resetComposer();
    setIsVibe(vibe);
    setComposerOpen(true);
    setTimeout(() => composerTextareaRef.current?.focus(), 150);
  }

  function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    const allowed = files.filter((file) => {
      const supportedType = Boolean(POST_FILE_EXTENSIONS[file.type]);
      if (!supportedType) return false;
      if (mediaType === "video") return file.type.startsWith("video/") && file.size <= 50 * 1024 * 1024;
      if (mediaType === "document") return file.type.startsWith("application/") && file.size <= 10 * 1024 * 1024;
      return file.type.startsWith("image/") && file.size <= (isVibe ? 5 : 8) * 1024 * 1024;
    });

    if (!allowed.length) {
      toast({
        title: "Arquivo não suportado",
        description: "Use imagem JPG, PNG, WebP, GIF ou AVIF (até 8 MB), vídeo MP4/WebM/MOV (até 50 MB) ou documento PDF/DOC/DOCX/PPT/PPTX (até 10 MB).",
        variant: "destructive",
      });
      return;
    }
    if (allowed.length !== files.length) {
      toast({ title: "Alguns arquivos foram ignorados", description: "Verifique o formato e o limite de tamanho permitido.", variant: "destructive" });
    }

    const newFiles =
      mediaType === "image" ? [...selectedFiles, ...allowed].slice(0, 6) : [allowed[0]];

    const urls = newFiles.map((file) =>
      mediaType === "document" ? "pdf-preview" : URL.createObjectURL(file)
    );

    previewUrls.forEach((url) => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    });

    setSelectedFiles(newFiles);
    setPreviewUrls(urls);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeFile(index: number) {
    const url = previewUrls[index];
    if (url?.startsWith("blob:")) URL.revokeObjectURL(url);

    setSelectedFiles((files) => files.filter((_, i) => i !== index));
    setPreviewUrls((urls) => urls.filter((_, i) => i !== index));
  }

  async function uploadPostFiles(uploadedPaths: string[]) {
    if (!user || !selectedFiles.length) return [];
    const urls: string[] = [];

    for (const file of selectedFiles) {
      const extension = POST_FILE_EXTENSIONS[file.type];
      if (!extension) throw new Error("Tipo de arquivo não suportado.");
      const path = `${user.id}/posts/${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage.from("post-media").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;
      uploadedPaths.push(path);

      const { data } = supabase.storage.from("post-media").getPublicUrl(path);
      urls.push(data.publicUrl);
    }

    return urls;
  }

  async function handlePost() {
    if (!user) return;
    if (!newContent.trim() && selectedFiles.length === 0) {
      toast({
        title: "Sua publicação está vazia",
        description: "Adicione um texto ou arquivo antes de publicar.",
        variant: "destructive",
      });
      return;
    }

    setPosting(true);
    const uploadedPaths: string[] = [];
    let postCreated = false;
    try {
      const mediaUrls = await uploadPostFiles(uploadedPaths);

      if (isVibe) {
        const { error } = await supabase.from("posts").insert({
          user_id: user.id,
          content: newContent.trim(),
          tag: "Vibe",
          media_url: mediaUrls[0] ?? null,
        });

        if (error) throw error;
        postCreated = true;
        toast({ title: "Vibe publicada!", description: "Seu momento ficará disponível por 24 horas." });
        closeComposer();
        loadVibes();
        return;
      }

      const payload = {
        user_id: user.id,
        content: newContent.trim(),
        title: newTitle.trim() || null,
        tag: selectedTag || null,
        media_url: mediaUrls[0] ?? null,
        media_urls: mediaUrls.length ? mediaUrls : null,
        video_url: mediaType === "video" ? mediaUrls[0] ?? null : null,
        document_url: mediaType === "document" ? mediaUrls[0] ?? null : null,
        event_at: eventAt || null,
        event_location: eventLocation.trim() || null,
        is_sold: false,
      };

      const { error } = await supabase.from("posts").insert(payload);
      if (error) throw error;
      postCreated = true;

      toast({ title: "Publicação criada!", description: "Sua publicação foi adicionada ao feed." });
      closeComposer();
      loadPosts();
    } catch (error: unknown) {
      if (!postCreated && uploadedPaths.length) {
        const { error: cleanupError } = await supabase.storage.from("post-media").remove(uploadedPaths);
        if (cleanupError) console.error("Não foi possível limpar arquivos de uma publicação incompleta:", cleanupError);
      }
      console.error("Erro ao publicar:", error);
      toast({
        title: "Não foi possível publicar",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setPosting(false);
    }
  }

  async function toggleLike(post: Post) {
    if (!user || pendingLikeIds.has(post.id)) return;
    const liked = !!post.user_liked;
    setPendingLikeIds((current) => new Set(current).add(post.id));

    setPosts((current) =>
      current.map((item) =>
        item.id === post.id
          ? {
              ...item,
              user_liked: !liked,
              likes_count: Math.max(0, item.likes_count + (liked ? -1 : 1)),
            }
          : item
      )
    );

    try {
      if (liked) {
        const { error } = await supabase.from("post_likes").delete().eq("post_id", post.id).eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("post_likes").insert({ post_id: post.id, user_id: user.id });
        if (error) throw error;
      }
    } catch (error) {
      console.error("Erro ao alterar curtida:", error);
      setPosts((current) => current.map((item) => item.id === post.id
        ? { ...item, user_liked: liked, likes_count: Math.max(0, item.likes_count + (liked ? 1 : -1)) }
        : item));
      toast({ title: "Não foi possível atualizar a curtida", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" });
    } finally {
      setPendingLikeIds((current) => { const next = new Set(current); next.delete(post.id); return next; });
    }
  }

  async function handleSave(post: Post) {
    if (!user) return;
    const saved = !!post.user_saved;

    setPosts((current) =>
      current.map((item) => (item.id === post.id ? { ...item, user_saved: !saved } : item))
    );

    try {
      if (saved) {
        const { error } = await supabase.from("saved_posts").delete().eq("post_id", post.id).eq("user_id", user.id);
        if (error) throw error;
        toast({ title: "Removido dos salvos" });
      } else {
        const { error } = await supabase.from("saved_posts").insert({ post_id: post.id, user_id: user.id });
        if (error) throw error;
        toast({ title: "Publicação salva" });
      }
    } catch (error) {
      console.error("Erro ao salvar:", error);
      loadPosts();
      toast({ title: "Não foi possível salvar a publicação", variant: "destructive" });
    }
  }

  async function handleDelete(post: Post) {
    if (!user || post.user_id !== user.id) return;
    if (!window.confirm("Tem certeza que deseja excluir esta publicação?")) return;

    try {
      const { error } = await supabase.from("posts").delete().eq("id", post.id).eq("user_id", user.id);
      if (error) throw error;

      setPosts((current) => current.filter((item) => item.id !== post.id));
      toast({ title: "Publicação excluída" });
    } catch (error) {
      console.error("Erro ao excluir publicação:", error);
      toast({ title: "Não foi possível excluir", variant: "destructive" });
    }
  }

  async function handleEdit() {
    if (!user || !editingPost) return;
    if (!editContent.trim()) {
      toast({ title: "A publicação não pode ficar vazia", variant: "destructive" });
      return;
    }

    try {
      const { data, error } = await supabase
        .from("posts")
        .update({ content: editContent.trim(), updated_at: new Date().toISOString() })
        .eq("id", editingPost.id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;

      setPosts((current) =>
        current.map((post) => (post.id === editingPost.id ? { ...post, ...data } : post))
      );

      setEditingPost(null);
      setEditContent("");
      toast({ title: "Publicação atualizada" });
    } catch (error) {
      console.error("Erro ao editar:", error);
      toast({ title: "Não foi possível editar a publicação", variant: "destructive" });
    }
  }

  async function handleMarkAsSold(post: Post) {
    if (!user || post.user_id !== user.id) return;

    try {
      const { data, error } = await supabase
        .from("posts")
        .update({ is_sold: !post.is_sold })
        .eq("id", post.id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;

      setPosts((current) =>
        current.map((item) => (item.id === post.id ? { ...item, ...data } : item))
      );

      toast({ title: post.is_sold ? "Anúncio reativado" : "Anúncio marcado como vendido" });
    } catch (error) {
      console.error("Erro ao alterar anúncio:", error);
      toast({ title: "Não foi possível atualizar o anúncio", variant: "destructive" });
    }
  }

  async function openComments(post: Post) {
    const requestId = ++commentsRequestRef.current;
    setSelectedPost(post);
    setComments([]);
    setCommentsLoadError(false);
    setCommentsOpen(true);
    setCommentsLoading(true);

    try {
      const { data, error } = await supabase
        .from("post_comments")
        .select("*")
        .eq("post_id", post.id)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(50);

      if (error) throw error;
      if (requestId !== commentsRequestRef.current) return;

      const commentList = [...(data ?? [])].reverse();
      const profiles = await fetchProfilesByIds(commentList.map((comment) => comment.user_id));
      if (requestId !== commentsRequestRef.current) return;
      setComments(commentList.map((comment) => ({ ...comment, profiles: profiles.get(comment.user_id) ?? null })));
    } catch (error) {
      if (requestId !== commentsRequestRef.current) return;
      console.error("Erro ao carregar comentários:", error);
      setCommentsLoadError(true);
      toast({ title: "Não foi possível carregar os comentários", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" });
    } finally {
      if (requestId === commentsRequestRef.current) setCommentsLoading(false);
    }
  }

  async function addComment() {
    if (!user || !selectedPost || !commentText.trim() || commentSending) return;
    const content = commentText.trim();
    if (content.length > 2000) {
      toast({ title: "Comentário muito longo", description: "O limite é de 2.000 caracteres.", variant: "destructive" });
      return;
    }
    const targetPostId = selectedPost.id;
    setCommentSending(true);
    setCommentText("");

    try {
      const { data, error } = await supabase
        .from("post_comments")
        .insert({ post_id: targetPostId, user_id: user.id, content })
        .select("*")
        .single();

      if (error) throw error;

      const profile = myProfile ?? (await fetchProfilesByIds([user.id])).get(user.id) ?? null;
      if (selectedPost?.id === targetPostId) {
        setComments((current) => current.some((item) => item.id === data.id) ? current : [...current, { ...data, profiles: profile }]);
      }
      setPosts((current) => current.map((post) =>
        post.id === targetPostId ? { ...post, comments_count: post.comments_count + 1 } : post
      ));
      setSelectedPost((current) => current?.id === targetPostId
        ? { ...current, comments_count: current.comments_count + 1 }
        : current);
    } catch (error) {
      console.error("Erro ao comentar:", error);
      setCommentText(content);
      toast({
        title: "Não foi possível enviar o comentário",
        description: error instanceof Error ? error.message : "Verifique sua conexão e tente novamente.",
        variant: "destructive",
      });
    } finally {
      setCommentSending(false);
    }
  }
  async function deleteComment(comment: Comment) {
    if (!user || comment.user_id !== user.id || deletingCommentIds.has(comment.id)) return;
    setDeletingCommentIds((current) => new Set(current).add(comment.id));
    try {
      const { error } = await supabase.from("post_comments").delete().eq("id", comment.id).eq("user_id", user.id);
      if (error) throw error;
      setComments((current) => current.filter((item) => item.id !== comment.id));
      setPosts((current) => current.map((post) => post.id === comment.post_id ? { ...post, comments_count: Math.max(0, post.comments_count - 1) } : post));
      setSelectedPost((current) => current?.id === comment.post_id ? { ...current, comments_count: Math.max(0, current.comments_count - 1) } : current);
    } catch (error) {
      console.error("Erro ao excluir comentário:", error);
      toast({ title: "Não foi possível excluir o comentário", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" });
    } finally {
      setDeletingCommentIds((current) => { const next = new Set(current); next.delete(comment.id); return next; });
    }
  }

  function handleAddToCalendar(post: Post) {
    if (!post.event_at) return;
    const start = new Date(post.event_at);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      post.title || "Evento"
    )}&dates=${formatDate(start)}/${formatDate(end)}&details=${encodeURIComponent(
      post.content || ""
    )}&location=${encodeURIComponent(post.event_location || "")}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  function closeComposer() {
    setComposerOpen(false);
    resetComposer();
  }

  function resetComposer() {
    previewUrls.forEach((url) => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    });

    setNewContent("");
    setNewTitle("");
    setSelectedTag(null);
    setMediaType("text");
    setSelectedFiles([]);
    setPreviewUrls([]);
    setEventAt("");
    setEventLocation("");
    setIsVibe(false);
    setEditingPost(null);
  }

  function openEditComposer(post: Post) {
    setEditingPost(post);
    setNewContent(post.content || "");
    setNewTitle(post.title || "");
    setSelectedTag(post.tag || null);
    setEventAt(post.event_at ? new Date(post.event_at).toISOString().slice(0, 16) : "");
    setEventLocation(post.event_location || "");
    setComposerOpen(true);
  }

  function handleComposerMediaType(type: MediaType) {
    setMediaType(type);
    setSelectedFiles([]);
    previewUrls.forEach((url) => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    });
    setPreviewUrls([]);
  }

  function getProfileInitials(profile?: Profile | null) {
    if (!profile?.full_name) return "U";
    return profile.full_name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }

  function getRoleBadge(post: Post) {
    const badge = post.author_badge;
    if (!badge) return null;
    return ROLE_BADGES[badge] ?? null;
  }

  function formatPostDate(date: string) {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR });
    } catch {
      return "";
    }
  }

  function formatPrice(value: number | null | undefined) {
    if (value == null) return "";
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  }

  function sharePost(post: Post) {
    const url = `${window.location.origin}/connect?post=${post.id}`;
    if (navigator.share) {
      navigator.share({ title: post.title || "Publicação", text: post.content || "", url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => {
        toast({ title: "Link copiado!", description: "Você pode compartilhar a publicação onde quiser." });
      }).catch(() => {
        toast({ title: "Não foi possível copiar o link", variant: "destructive" });
      });
    }
  }

  function openProfile(userId: string) {
    navigate(`/profile/${userId}`);
  }

  function handleVibeClick(vibe: Vibe) {
    setViewingVibe(vibe);
  }

  function selectComposerTag(tag: string) {
    setSelectedTag((current) => (current === tag ? null : tag));
  }

  function renderVibes() {
    return (
      <section className="mb-6 overflow-hidden rounded-[28px] border border-border/70 bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-base font-bold tracking-tight">Sua Vibe</h2>
              <Badge variant="secondary" className="text-[10px]">24 horas</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Momentos rápidos de quem faz parte do seu campus.</p>
          </div>
          <Button size="sm" variant="outline" className="shrink-0 gap-1.5 rounded-full" onClick={() => openComposer(true)}>
            <Plus className="h-3.5 w-3.5" /> Criar
          </Button>
        </div>
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-4 pb-2">
            <div className="w-[72px] shrink-0">
              <button type="button" aria-label={myVibeGroup ? "Ver suas Vibes" : "Criar sua Vibe"}
                onClick={() => myVibeGroup ? handleVibeClick(myVibeGroup.items[0]) : openComposer(true)}
                className="group relative mx-auto block rounded-full p-[3px] transition-transform active:scale-95">
                <span className={cn("absolute inset-0 rounded-full", myVibeGroup ? "bg-gradient-to-tr from-primary via-fuchsia-500 to-amber-400" : "border-2 border-dashed border-primary/60")} />
                <Avatar className="relative h-[66px] w-[66px] border-[3px] border-background">
                  <AvatarImage src={myAvatar ?? undefined} className="object-cover" />
                  <AvatarFallback>Eu</AvatarFallback>
                </Avatar>
                <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-sm">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </button>
              <p className="mt-2 truncate text-center text-[11px] font-semibold">Sua Vibe</p>
              <p className="text-center text-[10px] text-muted-foreground">{myVibeGroup ? `${myVibeGroup.items.length} momento(s)` : "Compartilhe"}</p>
            </div>
            {vibeGroups.filter(group => group.userId !== user?.id).map(group => {
              const vibe = group.items[group.items.length - 1];
              return (
                <button type="button" key={group.userId} onClick={() => handleVibeClick(group.items[0])}
                  aria-label={`Ver Vibes de ${vibe.profiles?.full_name || "estudante"}`}
                  className="group w-[72px] shrink-0 text-center">
                  <span className="mx-auto block rounded-full bg-gradient-to-tr from-primary via-fuchsia-500 to-amber-400 p-[3px] transition-transform group-active:scale-95">
                    <Avatar className="h-[66px] w-[66px] border-[3px] border-background">
                      <AvatarImage src={vibe.profiles?.avatar_url ?? undefined} className="object-cover" />
                      <AvatarFallback>{getProfileInitials(vibe.profiles)}</AvatarFallback>
                    </Avatar>
                  </span>
                  <span className="mt-2 block truncate text-[11px] font-medium">{vibe.profiles?.full_name?.split(" ")[0] || "Estudante"}</span>
                  <span className="block text-[10px] text-muted-foreground">{group.items.length > 1 ? `${group.items.length} momentos` : formatPostDate(vibe.created_at)}</span>
                </button>
              );
            })}
            {vibeGroups.length <= 1 && (
              <div className="flex min-w-[170px] items-center gap-2 rounded-2xl border border-dashed border-border/80 px-3 py-2 text-xs text-muted-foreground">
                <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                As novidades do campus aparecem aqui.
              </div>
            )}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </section>
    );
  }

  function renderComposer() {
    return (
      <Dialog open={composerOpen} onOpenChange={(open) => (open ? setComposerOpen(true) : closeComposer())}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-2xl max-h-[92dvh] p-0 overflow-hidden rounded-2xl sm:w-full">
          <DialogHeader className="px-4 pt-4 pb-3 border-b sm:px-6 sm:pt-6 sm:pb-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <DialogTitle className="text-xl">
                  {isVibe ? "Criar status" : editingPost ? "Editar publicação" : "Criar publicação"}
                </DialogTitle>
                <DialogDescription className="mt-1">
                  {isVibe
                    ? "Compartilhe um momento rápido com a comunidade."
                    : "Compartilhe conhecimento, oportunidades, eventos e ideias com outros estudantes."}
                </DialogDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={closeComposer} aria-label="Fechar">
                <X className="h-5 w-5" />
              </Button>
            </div>
          </DialogHeader>

          <div className="max-h-[calc(92dvh-150px)] overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex gap-3">
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarImage src={myAvatar ?? undefined} />
                <AvatarFallback>
                  {getProfileInitials({
                    id: user?.id || "",
                    full_name: user?.user_metadata?.full_name ?? null,
                    avatar_url: myAvatar,
                    course: null,
                    })}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">{user?.user_metadata?.full_name || "Você"}</span>
                  <Badge variant="secondary" className="text-[10px] h-5">
                    <Globe className="h-3 w-3 mr-1" />
                    Público
                  </Badge>
                </div>

                {isVibe ? (
                  <Textarea
                    ref={composerTextareaRef}
                    value={newContent}
                    onChange={(event) => setNewContent(event.target.value)}
                    placeholder="O que está acontecendo?"
                    className="min-h-[150px] resize-none border-0 px-0 focus-visible:ring-0 text-base"
                    maxLength={500}
                  />
                ) : (
                  <>
                    <Input
                      value={newTitle}
                      onChange={(event) => setNewTitle(event.target.value)}
                      placeholder="Título (opcional)"
                      className="mb-3"
                      maxLength={120}
                    />
                    <Textarea
                      ref={composerTextareaRef}
                      value={newContent}
                      onChange={(event) => setNewContent(event.target.value)}
                      placeholder="O que você quer compartilhar com a comunidade?"
                      className="min-h-[160px] resize-none text-base"
                      maxLength={5000}
                    />
                  </>
                )}
                <div className="flex justify-end mt-1">
                  <span className="text-[11px] text-muted-foreground">{newContent.length}/{isVibe ? 500 : 5000}</span>
                </div>
              </div>
            </div>

            {!isVibe && (
              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm font-semibold">Categoria</Label>
                    {selectedTag && (
                      <button type="button" className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setSelectedTag(null)}>
                        Limpar
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ACADEMIC_TAGS.map((tag) => {
                      const Icon = POST_CATEGORY_ICONS[tag] ?? Tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => selectComposerTag(tag)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                            selectedTag === tag ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>


                {selectedTag === "Evento" && (
                  <div className="rounded-xl border p-4 bg-muted/20">
                    <div className="flex items-center gap-2 mb-3">
                      <CalendarDays className="h-4 w-4" />
                      <div>
                        <p className="text-sm font-semibold">Dados do evento</p>
                        <p className="text-xs text-muted-foreground">Adicione data, horário e local.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Data e horário</Label>
                        <Input type="datetime-local" value={eventAt} onChange={(event) => setEventAt(event.target.value)} className="mt-1.5" />
                      </div>
                      <div>
                        <Label className="text-xs">Local</Label>
                        <Input value={eventLocation} onChange={(event) => setEventLocation(event.target.value)} placeholder="Ex.: Auditório..." className="mt-1.5" />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-semibold">Adicionar ao post</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                    <Button
                      type="button"
                      variant={mediaType === "image" ? "secondary" : "outline"}
                      className="justify-start gap-2"
                      onClick={() => handleComposerMediaType("image")}
                    >
                      <ImageIcon className="h-4 w-4" />
                      Foto
                    </Button>
                    <Button
                      type="button"
                      variant={mediaType === "video" ? "secondary" : "outline"}
                      className="justify-start gap-2"
                      onClick={() => handleComposerMediaType("video")}
                    >
                      <Video className="h-4 w-4" />
                      Vídeo
                    </Button>
                    <Button
                      type="button"
                      variant={mediaType === "document" ? "secondary" : "outline"}
                      className="justify-start gap-2"
                      onClick={() => handleComposerMediaType("document")}
                    >
                      <FileText className="h-4 w-4" />
                      Arquivo
                    </Button>
                  </div>

                  {mediaType !== "text" && (
                    <div className="mt-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={mediaType === "image" ? "image/*" : mediaType === "video" ? "video/*" : ".pdf,.doc,.docx,.ppt,.pptx"}
                        multiple={mediaType === "image"}
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full h-24 border-dashed flex flex-col gap-1"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <UploadCloud className="h-6 w-6" />
                        <span className="text-sm font-medium">
                          {mediaType === "image" ? "Escolher fotos" : mediaType === "video" ? "Escolher vídeo" : "Escolher arquivo"}
                        </span>
                        <span className="text-xs text-muted-foreground">Clique para selecionar do dispositivo</span>
                      </Button>
                    </div>
                  )}

                  {previewUrls.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {previewUrls.map((url, index) => (
                        <div key={`${url}-${index}`} className="relative rounded-xl overflow-hidden border bg-muted aspect-square">
                          {mediaType === "image" ? (
                            <img src={url} alt="" className="h-full w-full object-cover" />
                          ) : mediaType === "video" ? (
                            <video src={url} controls className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex flex-col items-center justify-center gap-2 p-3 text-center">
                              <FileText className="h-8 w-8" />
                              <span className="text-xs break-all">{selectedFiles[index]?.name}</span>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/70 text-white flex items-center justify-center"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {isVibe && (
              <div className="mt-4">
                <p className="mb-3 text-xs text-muted-foreground">Adicione uma foto ou compartilhe uma frase. Sua Vibe fica disponível por 24 horas.</p>
                <div className="mt-3">
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
                  <Button type="button" variant="outline" className="gap-2" onClick={() => fileInputRef.current?.click()}>
                    <ImagePlus className="h-4 w-4" />
                    Adicionar imagem
                  </Button>
                </div>
                {previewUrls[0] && (
                  <div className="relative mt-3 overflow-hidden rounded-xl border aspect-video">
                    <img src={previewUrls[0]} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeFile(0)}
                      className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/70 text-white flex items-center justify-center"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 border-t bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-6 sm:py-4 flex items-center justify-between gap-3">
            <div className="text-xs text-muted-foreground hidden sm:block">
              {isVibe ? "Seu status desaparecerá após 24 horas." : "Revise as informações antes de publicar."}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Button type="button" variant="ghost" onClick={closeComposer}>
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handlePost}
                disabled={posting || (!newContent.trim() && !selectedFiles.length)}
                className="gap-2 min-w-[120px]"
              >
                {posting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publicando...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Publicar
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  function renderPostCard(post: Post) {
    const roleBadge = getRoleBadge(post);
    const CategoryIcon = post.tag ? POST_CATEGORY_ICONS[post.tag] ?? Tag : Globe;

    return (
      <Card key={post.id} className="overflow-hidden rounded-[24px] border-border/70 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
        <CardHeader className="p-3 pb-2 sm:p-5 sm:pb-3">
          <div className="flex items-start gap-3">
            <button type="button" onClick={() => openProfile(post.user_id)} className="shrink-0">
              <Avatar className="h-10 w-10">
                <AvatarImage src={post.profiles?.avatar_url ?? undefined} />
                <AvatarFallback>{getProfileInitials(post.profiles)}</AvatarFallback>
              </Avatar>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => openProfile(post.user_id)} className="font-semibold text-sm hover:underline truncate">
                  {post.profiles?.full_name || "Estudante"}
                </button>
                {roleBadge && (
                  <Badge variant="secondary" className="h-5 gap-1 text-[10px] shrink-0">
                    <roleBadge.icon className="h-3 w-3" />
                    {roleBadge.label}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{formatPostDate(post.created_at)}</span>
                {post.profiles?.course && (
                  <>
                    <span>·</span>
                    <span className="truncate max-w-[180px]">{post.profiles.course}</span>
                  </>
                )}
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {post.user_id === user?.id && (
                  <>
                    <DropdownMenuItem onClick={() => openEditComposer(post)}>
                      <Edit3 className="h-4 w-4 mr-2" />
                      Editar
                    </DropdownMenuItem>
                    {post.tag === "Venda" && (
                      <DropdownMenuItem onClick={() => handleMarkAsSold(post)}>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        {post.is_sold ? "Reativar anúncio" : "Marcar como vendido"}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => handleDelete(post)} className="text-destructive focus:text-destructive">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem onClick={() => sharePost(post)}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Compartilhar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast({ title: "Obrigado pelo aviso", description: "A publicação será analisada." })}>
                  <Flag className="h-4 w-4 mr-2" />
                  Denunciar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {(post.tag || post.title) && (
            <div className="mt-2 flex items-center gap-2">
              {post.tag && (
                <Badge variant="outline" className="gap-1 text-xs">
                  <CategoryIcon className="h-3 w-3" />
                  {post.tag}
                </Badge>
              )}
              {post.is_sold && (
                <Badge variant="secondary" className="text-xs">
                  Vendido
                </Badge>
              )}
            </div>
          )}
        </CardHeader>

        <CardContent className="px-3 pb-3 sm:px-5">
          {post.title && <h3 className="font-semibold text-lg mb-2 leading-snug">{post.title}</h3>}
          <p className="text-sm leading-6 whitespace-pre-wrap break-words">{post.content}</p>

          {post.media_urls && post.media_urls.length > 0 && (
            <div className={cn("mt-4 grid gap-1.5 sm:gap-2", post.media_urls.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
              {post.media_urls.map((url, index) => (
                <div key={`${url}-${index}`}
                  className={cn("overflow-hidden bg-muted", post.media_urls?.length === 1 ? "max-h-[min(72svh,680px)] rounded-xl border" : "aspect-square rounded-lg sm:rounded-xl")}>
                  <img src={url} alt={`Imagem ${index + 1} da publicação`} loading="lazy" decoding="async"
                    className={cn("h-full w-full", post.media_urls?.length === 1 ? "object-contain" : "object-cover")} />
                </div>
              ))}
            </div>
          )}

          {!post.media_urls && post.media_url && !post.video_url && !post.document_url && (
            <div className="mt-4 flex max-h-[min(72svh,680px)] items-center justify-center overflow-hidden rounded-xl border bg-muted">
              <img src={post.media_url} alt="Imagem da publicação" loading="lazy" decoding="async" className="max-h-[min(72svh,680px)] w-full object-contain" />
            </div>
          )}

          {post.video_url && (
            <div className="mt-4 overflow-hidden rounded-xl border bg-black">
              <FeedVideo src={post.video_url} />
            </div>
          )}

          {post.document_url && (
            <a
              href={post.document_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center gap-3 rounded-xl border p-4 hover:bg-muted transition-colors"
            >
              <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm">Documento anexado</p>
                <p className="text-xs text-muted-foreground">Clique para abrir o arquivo</p>
              </div>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
          )}

          {post.price != null && (
            <div className="mt-4 rounded-xl border p-4 bg-muted/20">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Preço</p>
                  <p className="text-xl font-bold">{formatPrice(post.price)}</p>
                  {post.original_price != null && post.original_price > post.price && (
                    <p className="text-xs text-muted-foreground line-through">{formatPrice(post.original_price)}</p>
                  )}
                </div>
                {post.is_sold ? <Badge variant="secondary">Vendido</Badge> : <Badge>Disponível</Badge>}
              </div>
            </div>
          )}

          {post.event_at && (
            <div className="mt-4 rounded-xl border p-4">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <CalendarDays className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm">Evento</p>
                  <p className="text-sm mt-1">
                    {new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeStyle: "short" }).format(
                      new Date(post.event_at)
                    )}
                  </p>
                  {post.event_location && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {post.event_location}
                    </div>
                  )}
                  <Button variant="outline" size="sm" className="mt-3 gap-2" onClick={() => handleAddToCalendar(post)}>
                    <CalendarDays className="h-4 w-4" />
                    Adicionar ao calendário
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-0 flex-col items-stretch">
          <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
            <span>{post.likes_count} curtida{post.likes_count !== 1 ? "s" : ""}</span>
            <span>{post.comments_count} comentário{post.comments_count !== 1 ? "s" : ""}</span>
          </div>

          <div className="grid grid-cols-4 gap-1 mt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleLike(post)}
              disabled={pendingLikeIds.has(post.id)}
              aria-pressed={!!post.user_liked}
              className={cn("gap-2", post.user_liked && "text-primary")}
            >
              <Heart className={cn("h-4 w-4", post.user_liked && "fill-current")} />
              <span className="hidden sm:inline">Curtir</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => openComments(post)} className="gap-2">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Comentar</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleSave(post)}
              className={cn("gap-2", post.user_saved && "text-primary")}
            >
              <Bookmark className={cn("h-4 w-4", post.user_saved && "fill-current")} />
              <span className="hidden sm:inline">Salvar</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => sharePost(post)} className="gap-2">
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">Compartilhar</span>
            </Button>
          </div>
        </CardFooter>
      </Card>
    );
  }

  function renderFeedHeader() {

    return (
      <section className="relative isolate overflow-hidden rounded-[28px] border border-border/70 bg-card shadow-sm">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground">
                <Sparkles className="h-3 w-3" /> Comunidade em movimento
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Seu campus. Sua rede.</h1>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                Ideias, oportunidades e conversas que aproximam estudantes.
              </p>
            </div>
            <Button className="hidden h-11 gap-2 rounded-2xl px-5 font-bold shadow-sm sm:inline-flex" onClick={() => openComposer(false)}>
              <Plus className="h-4 w-4" /> Publicar
            </Button>
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border/70 bg-background/85 p-2.5 shadow-sm backdrop-blur">
            <Avatar className="h-10 w-10 shrink-0 ring-2 ring-primary/20">
              <AvatarImage src={myAvatar ?? undefined} />
              <AvatarFallback>
                {getProfileInitials({
                  id: user?.id || "",
                  full_name: user?.user_metadata?.full_name ?? null,
                  avatar_url: myAvatar,
                  course: null,
                })}
              </AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={() => openComposer(false)}
              className="min-h-10 min-w-0 flex-1 rounded-xl px-2 text-left text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              No que você está pensando hoje?
            </button>
            <Button size="icon" variant="secondary" className="h-10 w-10 shrink-0 rounded-xl bg-primary/15 text-foreground hover:bg-primary/25" onClick={() => openComposer(false)} aria-label="Criar publicação">
              <PenLine className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Buscar pessoas, assuntos e oportunidades..."
                className="h-11 rounded-2xl border-border/70 bg-background pl-10"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <div className="flex min-w-0 items-center gap-1 rounded-2xl border border-border/70 bg-background p-1">
                {([
                  ["for-you", "Para você"],
                  ["trending", "Em alta"],
                  ["university", "Universidade"],
                  ["course", "Meu curso"],
                ] as const).map(([value, label]) => (
                  <Button key={value} size="sm" variant={feedMode === value ? "secondary" : "ghost"} onClick={() => setFeedMode(value)}
                    className={cn("h-9 shrink-0 rounded-xl px-3 text-xs font-bold", feedMode === value && "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90")}>
                    {label}
                  </Button>
                ))}
              </div>
              <Button
                variant={showSavedOnly ? "secondary" : "outline"}
                size="sm"
                className={cn("h-10 shrink-0 gap-2 rounded-xl px-3", showSavedOnly && "border-primary/40 bg-primary/15 text-foreground")}
                onClick={() => setSearchParams(showSavedOnly ? {} : { saved: "1" }, { replace: true })}
              >
                <Bookmark className={cn("h-4 w-4", showSavedOnly && "fill-current")} /> Salvos
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  function renderFeed() {
    if (loading) {
      return (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      );
    }

    if (postsQuery.isError && !posts.length) {
      return <div className="py-10 text-center"><p className="mb-3 text-muted-foreground">Não foi possível carregar o feed.</p><Button variant="outline" onClick={() => postsQuery.refetch()}>Tentar novamente</Button></div>;
    }
    if (filteredPosts.length === 0) {
      return (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <MessageCircle className="h-7 w-7 text-muted-foreground" />
            </div>
            <h2 className="font-semibold text-lg">Nenhuma publicação encontrada</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">
              {showSavedOnly
                ? "Você ainda não salvou publicações."
                : searchTerm
                ? "Tente pesquisar por outro termo."
                : "Seja o primeiro a compartilhar algo com a comunidade."}
            </p>
            {!showSavedOnly && !searchTerm && (
              <Button className="mt-5 gap-2" onClick={() => openComposer(false)}>
                <Plus className="h-4 w-4" />
                Criar publicação
              </Button>
            )}
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-3 sm:space-y-4">
        {filteredPosts.map((post) => renderPostCard(post))}
        {postsQuery.hasNextPage && <Button variant="outline" className="w-full" disabled={postsQuery.isFetchingNextPage} onClick={() => postsQuery.fetchNextPage()}>{postsQuery.isFetchingNextPage ? <Loader2 className="h-4 w-4 animate-spin" /> : "Carregar mais"}</Button>}
        {postsQuery.isFetchNextPageError && <p className="text-center text-sm text-destructive">Não foi possível carregar mais publicações. Tente novamente.</p>}
      </div>
    );
  }

  function renderCommentsDialog() {
    return (
      <Dialog open={commentsOpen} onOpenChange={(open) => { setCommentsOpen(open); if (!open) commentsRequestRef.current += 1; }}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-lg max-h-[88dvh] p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="px-5 py-4 border-b">
            <DialogTitle className="text-lg">Comentários</DialogTitle>
            <DialogDescription>{selectedPost ? `${selectedPost.comments_count} comentário(s) nesta publicação. Seja respeitoso e construtivo.` : "Participe da conversa."}</DialogDescription>
          </DialogHeader>

          <div className="max-h-[55dvh] min-h-[180px] overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
            {commentsLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : commentsLoadError ? (
              <div className="py-10 text-center">
                <p className="text-sm text-muted-foreground">Não foi possível exibir a conversa.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => selectedPost && openComments(selectedPost)}>Tentar novamente</Button>
              </div>
            ) : comments.length === 0 ? (
              <div className="py-10 text-center">
                <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="font-medium text-sm">Ainda não há comentários</p>
                <p className="text-xs text-muted-foreground mt-1">Seja o primeiro a comentar.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={comment.profiles?.avatar_url ?? undefined} />
                      <AvatarFallback>{getProfileInitials(comment.profiles)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="min-w-0 rounded-2xl rounded-tl-md bg-muted/80 px-3.5 py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs">{comment.profiles?.full_name || "Estudante"}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground">{formatPostDate(comment.created_at)}</span>
                            {comment.user_id === user?.id && (
                              <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" disabled={deletingCommentIds.has(comment.id)} onClick={() => deleteComment(comment)} aria-label="Excluir comentário">
                                {deletingCommentIds.has(comment.id) ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                              </Button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm mt-1 whitespace-pre-wrap break-words">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t bg-background/95 p-3 sm:p-4">
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Input
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    addComment();
                  }
                }}
                placeholder="Escreva um comentário..."
                maxLength={2000}
                disabled={commentSending || commentsLoading}
                aria-label="Escreva um comentário"
                className="h-11 rounded-2xl"
              />
                <p className="mt-1 px-1 text-[10px] text-muted-foreground">{commentText.length}/2000 · Enter para enviar</p>
              </div>
              <Button size="icon" onClick={addComment} disabled={!commentText.trim() || commentSending || commentsLoading} className="h-11 w-11 shrink-0 rounded-2xl" aria-label="Enviar comentário">
                {commentSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  function renderVibeDialog() {
    if (!viewingVibe) return null;
    const items = vibeGroups.find(group => group.userId === viewingVibe.user_id)?.items ?? [];
    const index = items.findIndex(item => item.id === viewingVibe.id);
    return (
      <Dialog open={!!viewingVibe} onOpenChange={(open) => !open && setViewingVibe(null)}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-lg max-h-[92dvh] overflow-y-auto rounded-2xl p-0">
          <DialogHeader className="sr-only"><DialogTitle>Vibes</DialogTitle><DialogDescription>Momentos de {viewingVibe.profiles?.full_name || "estudante"}</DialogDescription></DialogHeader>
          <div className="flex gap-1 px-4 pt-4" aria-label={`Vibe ${index + 1} de ${items.length}`}>
            {items.map((item, position) => <div key={item.id} className={cn("h-1 flex-1 rounded-full", position <= index ? "bg-primary" : "bg-muted")} />)}
          </div>
          <div className="relative">
            {viewingVibe.media_url ? (
              <img src={viewingVibe.media_url} alt="" className="max-h-[72svh] w-full bg-black object-contain" />
            ) : (
              <div className="min-h-[350px] flex items-center justify-center p-10 bg-muted">
                <p className="text-center text-lg font-medium whitespace-pre-wrap">{viewingVibe.content}</p>
              </div>
            )}
            <Button
              variant="secondary"
              size="icon"
              className="absolute top-3 right-3 rounded-full"
              onClick={() => setViewingVibe(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={viewingVibe.profiles?.avatar_url ?? undefined} />
                <AvatarFallback>{getProfileInitials(viewingVibe.profiles)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm">{viewingVibe.profiles?.full_name || "Estudante"}</p>
                <p className="text-xs text-muted-foreground">{formatPostDate(viewingVibe.created_at)}</p>
              </div>
            </div>
            {viewingVibe.media_url && viewingVibe.content && (
              <p className="text-sm whitespace-pre-wrap mt-4">{viewingVibe.content}</p>
            )}
            <div className="mt-4 flex justify-between gap-3">
              <Button variant="outline" disabled={index <= 0} onClick={() => { const previous = items[index - 1]; if (previous) setViewingVibe(previous); }}>Anterior</Button>
              <Button onClick={() => { const next = items[index + 1]; setViewingVibe(next ?? null); }}>{index < items.length - 1 ? "Próximo" : "Concluir"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <div className="min-h-screen min-w-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.08),transparent_42%)]">
      <PullToRefreshIndicator {...ptr} />
      <main className="w-full min-w-0 pb-4">
        {renderVibes()}
        {!showSavedOnly && <HomeHighlights highlights={highlights} />}
        {renderFeedHeader()}
        {renderFeed()}
      </main>

      {renderComposer()}
      {renderCommentsDialog()}
      {renderVibeDialog()}

      <Dialog
        open={!!editingPost}
        onOpenChange={(open) => {
          if (!open) {
            setEditingPost(null);
            setEditContent("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar publicação</DialogTitle>
            <DialogDescription>Altere o texto da sua publicação.</DialogDescription>
          </DialogHeader>

          <Textarea value={editContent} onChange={(event) => setEditContent(event.target.value)} className="min-h-[180px]" />

          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setEditingPost(null);
                setEditContent("");
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handleEdit} disabled={!editContent.trim()} className="gap-2">
              <Save className="h-4 w-4" />
              Salvar alterações
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
