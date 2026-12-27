import { describe, expect, it } from "vitest";
import { explainPost, isActiveVibe, rankFeedPosts, type RankedPost } from "./feedRanking";

const now = Date.parse("2026-10-04T12:00:00Z");
const context = { universityId: "ufal", courseId: "economia", communityIds: new Set<string>(), followingIds: new Set<string>() };
const post = (id: string, university_id: string, course_id: string, age: number, extras: Partial<RankedPost> = {}): RankedPost => ({
  id, user_id: id, created_at: new Date(now - age * 3_600_000).toISOString(), likes_count: 0, comments_count: 0,
  university_id, profiles: { university_id, course_id }, ...extras,
});

describe("academic feed discovery", () => {
  it("expires Vibes after 24 hours", () => {
    expect(isActiveVibe(new Date(now - 23 * 3_600_000).toISOString(), now)).toBe(true);
    expect(isActiveVibe(new Date(now - 24 * 3_600_000).toISOString(), now)).toBe(false);
  });

  it("filters university and course views to their own context", () => {
    const posts = [post("a", "ufal", "economia", 1), post("b", "outra", "economia", 1), post("c", "ufal", "medicina", 1)];
    expect(rankFeedPosts(posts, context, "university", now).map(p => p.id)).toEqual(["a", "c"]);
    expect(rankFeedPosts(posts, context, "course", now).map(p => p.id)).toEqual(["a", "b"]);
  });

  it("filters university posts using the post tenant when author profile is unavailable", () => {
    const posts = [
      { ...post("tenant", "ufal", "economia", 1), profiles: null },
      { ...post("other", "outra", "economia", 1), profiles: null },
    ];
    expect(rankFeedPosts(posts, context, "university", now).map(p => p.id)).toEqual(["tenant"]);
  });

  it("handles invalid timestamps and negative engagement without breaking ordering", () => {
    const malformed = { ...post("bad", "ufal", "economia", 1), created_at: "not-a-date", likes_count: -10, comments_count: Number.NaN };
    const valid = post("valid", "ufal", "economia", 100);
    expect(rankFeedPosts([malformed, valid], context, "for-you", now).map(p => p.id)).toEqual(["valid", "bad"]);
  });

  it("explains a course recommendation", () => {
    expect(explainPost(post("a", "ufal", "economia", 1), context)).toBe("Relacionado ao seu curso");
  });

  it("balances freshness and meaningful engagement in For You", () => {
    const fresh = post("fresh", "outra", "medicina", 1);
    const relevant = post("relevant", "ufal", "economia", 12, { likes_count: 28, comments_count: 8 });
    expect(rankFeedPosts([fresh, relevant], context, "for-you", now)[0].id).toBe("relevant");
  });

  it("prioritizes posts from followed people and joined communities", () => {
    const followed = { ...post("followed", "outra", "medicina", 2), user_id: "followed-user" };
    const community = { ...post("community", "outra", "medicina", 2), community_id: "community-1" };
    const ordinary = post("ordinary", "outra", "medicina", 2);
    const personalizedContext = {
      ...context,
      followingIds: new Set(["followed-user"]),
      communityIds: new Set(["community-1"]),
    };
    expect(rankFeedPosts([ordinary, community, followed], personalizedContext, "for-you", now).map(p => p.id))
      .toEqual(["followed", "community", "ordinary"]);
  });

  it("keeps trending posts with higher engagement ahead", () => {
    const posts = [post("quiet", "ufal", "economia", 1), post("popular", "ufal", "economia", 8, { likes_count: 40, comments_count: 12 })];
    expect(rankFeedPosts(posts, context, "trending", now)[0].id).toBe("popular");
  });

  it("avoids consecutive posts from the same author when alternatives exist", () => {
    const posts = [
      { ...post("a1", "ufal", "economia", 1), user_id: "ana" },
      { ...post("a2", "ufal", "economia", 2), user_id: "ana" },
      { ...post("b1", "ufal", "economia", 3), user_id: "bia" },
    ];
    const ranked = rankFeedPosts(posts, context, "for-you", now);
    expect(ranked[0].user_id).not.toBe(ranked[1].user_id);
  });
});
