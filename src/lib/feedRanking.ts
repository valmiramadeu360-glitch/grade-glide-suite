/** Ranking client-side do feed. A elegibilidade continua protegida pelas políticas RLS do banco. */
export type FeedMode = "for-you" | "trending" | "university" | "course";
export const VIBE_HOURS = 24;
const HOUR_MS = 3_600_000;

export const isActiveVibe = (createdAt: string, now = Date.now()) => {
  const created = Date.parse(createdAt);
  const age = now - created;
  return Number.isFinite(created) && age >= 0 && age < VIBE_HOURS * HOUR_MS;
};

export interface RankedPost {
  id: string;
  created_at: string;
  user_id: string;
  university_id?: string | null;
  tag?: string | null;
  title?: string | null;
  content?: string | null;
  media_url?: string | null;
  media_urls?: string[] | null;
  video_url?: string | null;
  event_at?: string | null;
  community_id?: string | null;
  likes_count: number;
  comments_count: number;
  profiles?: { university_id?: string | null; course_id?: string | null } | null;
}

export interface FeedContext {
  universityId?: string | null;
  courseId?: string | null;
  communityIds: Set<string>;
  followingIds: Set<string>;
}

const hoursSince = (createdAt: string, now: number) => {
  const created = Date.parse(createdAt);
  return Number.isFinite(created) ? Math.max(0, (now - created) / HOUR_MS) : Number.POSITIVE_INFINITY;
};

const safeCount = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

function scorePost(post: RankedPost, context: FeedContext, mode: FeedMode, now: number) {
  const age = hoursSince(post.created_at, now);
  const recency = Number.isFinite(age) ? Math.exp(-age / (mode === "trending" ? 30 : 42)) : 0;
  const engagement = Math.min(Math.log1p(safeCount(post.likes_count) + safeCount(post.comments_count) * 2.4) / 5, 1);
  const social = context.followingIds.has(post.user_id) ? 0.16 : 0;
  const course = context.courseId && post.profiles?.course_id === context.courseId ? 0.16 : 0;
  const postUniversity = post.profiles?.university_id ?? post.university_id;
  const university = context.universityId && postUniversity === context.universityId ? 0.09 : 0;
  const community = context.communityIds.has(post.community_id ?? "") ? 0.14 : 0;
  const hasUsefulContent = Boolean(post.title?.trim() || post.content?.trim() || post.media_url || post.video_url || post.media_urls?.length);
  const completeness = hasUsefulContent ? 0.035 : 0;
  const eventTime = post.event_at ? Date.parse(post.event_at) - now : Number.NaN;
  const urgency = Number.isFinite(eventTime) && eventTime > 0 && eventTime < 48 * HOUR_MS ? 0.18 : 0;

  if (mode === "trending") return engagement * 0.55 + recency * 0.35 + urgency + social * 0.2;
  return recency * 0.42 + engagement * 0.18 + social + course + university + community + completeness + urgency;
}

export function explainPost(post: RankedPost, context: FeedContext, now = Date.now()): string {
  const eventTime = post.event_at ? Date.parse(post.event_at) - now : Number.NaN;
  if (Number.isFinite(eventTime) && eventTime > 0 && eventTime < 48 * HOUR_MS) return "Evento próximo";
  if (context.followingIds.has(post.user_id)) return "Você segue esta pessoa";
  if (context.communityIds.has(post.community_id ?? "")) return "Da sua comunidade";
  if (context.courseId && post.profiles?.course_id === context.courseId) return "Relacionado ao seu curso";
  if (context.universityId && (post.profiles?.university_id ?? post.university_id) === context.universityId) return "Da sua universidade";
  return "Descoberta no campus";
}

/** Ordena os itens já carregados, favorecendo relevância sem abandonar publicações recentes. */
export function rankFeedPosts<T extends RankedPost>(
  posts: T[],
  context: FeedContext,
  mode: FeedMode = "for-you",
  now = Date.now(),
): T[] {
  const eligible = posts.filter(post => {
    if (mode === "university") return !!context.universityId && (post.profiles?.university_id ?? post.university_id) === context.universityId;
    if (mode === "course") return !!context.courseId && post.profiles?.course_id === context.courseId;
    return true;
  });

  const ranked = eligible
    .map((post, index) => ({ post, index, score: scorePost(post, context, mode, now) }))
    .sort((a, b) => b.score - a.score || b.post.created_at.localeCompare(a.post.created_at) || a.index - b.index)
    .map(item => item.post);

  // Evita que um único autor ocupe posições consecutivas quando há alternativas.
  const diversified: T[] = [];
  const remaining = [...ranked];
  while (remaining.length) {
    const previousAuthor = diversified[diversified.length - 1]?.user_id;
    const previousTwoAuthors = diversified.slice(-2).map(item => item.user_id);
    const nextIndex = remaining.findIndex(item =>
      item.user_id !== previousAuthor &&
      !(previousTwoAuthors.length === 2 && previousTwoAuthors[0] === item.user_id && previousTwoAuthors[1] === item.user_id)
    );
    diversified.push(remaining.splice(nextIndex < 0 ? 0 : nextIndex, 1)[0]);
  }
  return diversified;
}
