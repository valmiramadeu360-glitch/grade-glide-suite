import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHomeHighlights } from "./useHomeHighlights";
import { publishedNewsQuery } from "@/lib/news";

const state = vi.hoisted(() => ({
  user: { id: "student-a" } as { id: string } | null,
  profile: { university_id: "university-a", campus_id: "campus-a", course_id: "course-a" } as { university_id: string; campus_id: string | null; course_id: string | null },
  calls: [] as { table: string; method: string; args: unknown[] }[],
  failEvents: false,
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: state.user }) }));
vi.mock("@/hooks/useTenant", () => ({ useTenant: () => ({ profile: state.profile }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: (table: string) => {
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "eq", "is", "or", "lte", "order", "limit", "abortSignal"]) {
    builder[method] = (...args: unknown[]) => { state.calls.push({ table, method, args }); return builder; };
  }
  builder.then = (resolve: (value: unknown) => void) => resolve({
    data: state.failEvents && table === "campus_events" ? null : [{ id: `${table}-1`, title: "Registro real" }],
    error: state.failEvents && table === "campus_events" ? new Error("Unavailable") : null,
  });
  return builder;
} } }));

function setup(enabled = true) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { ...renderHook(() => useHomeHighlights(enabled), { wrapper }), client };
}

beforeEach(() => {
  state.user = { id: "student-a" };
  state.profile = { university_id: "university-a", campus_id: "campus-a", course_id: "course-a" };
  state.calls = [];
  state.failEvents = false;
});
afterEach(cleanup);

describe("descoberta acadêmica no Início", () => {
  it("limita cada prévia e mantém a universidade inclusive para uma sessão administrativa", async () => {
    const { result, client } = setup();
    await waitFor(() => expect(result.current.news.isSuccess && result.current.events.isSuccess && result.current.scholarships.isSuccess).toBe(true));
    for (const table of ["campus_events", "scholarship_calls", "news_posts"]) {
      expect(state.calls).toContainEqual({ table, method: "limit", args: [1] });
      expect(state.calls).toContainEqual({ table, method: "eq", args: [table === "news_posts" ? "news_channels.university_id" : "university_id", "university-a"] });
    }
    for (const key of client.getQueryCache().getAll().map(q => q.queryKey)) {
      expect(key).toEqual(expect.arrayContaining(["student-a", "university-a", "campus-a", "course-a"]));
    }
  });

  it("não busca destaques na lista de salvos nem sem usuário autenticado", () => {
    const disabled = setup(false);
    expect(state.calls).toHaveLength(0);
    disabled.unmount();
    state.user = null;
    setup();
    expect(state.calls).toHaveLength(0);
  });

  it("não oculta editais e notícias quando eventos falham", async () => {
    state.failEvents = true;
    const { result } = setup();
    await waitFor(() => expect(result.current.events.isError).toBe(true));
    await waitFor(() => expect(result.current.news.isSuccess && result.current.scholarships.isSuccess).toBe(true));
    expect(result.current.events.data).toBeUndefined();
  });

  it("exige conteúdo publicado de um jornal aprovado e ativo, nunca futuro ou global", () => {
    publishedNewsQuery(state.profile, new Date("2027-01-02T00:00:00Z"));
    for (const args of [["status", "published"], ["news_channels.status", "approved"], ["news_channels.is_active", true]]) {
      expect(state.calls).toContainEqual({ table: "news_posts", method: "eq", args });
    }
    expect(state.calls).toContainEqual({ table: "news_posts", method: "lte", args: ["published_at", "2027-01-02T00:00:00.000Z"] });
    expect(state.calls).toContainEqual({ table: "news_posts", method: "or", args: ["scope.eq.university,and(scope.eq.campus,campus_id.eq.campus-a),and(scope.eq.course,course_id.eq.course-a)", { referencedTable: "news_channels" }] });
  });

  it("sem campus ou curso, inclui apenas o conteúdo universitário", async () => {
    state.profile = { university_id: "university-a", campus_id: null, course_id: null };
    const { result } = setup();
    await waitFor(() => expect(result.current.news.isSuccess).toBe(true));
    expect(state.calls).toContainEqual({ table: "news_posts", method: "or", args: ["scope.eq.university", { referencedTable: "news_channels" }] });
    for (const table of ["campus_events", "scholarship_calls"]) {
      expect(state.calls).toContainEqual({ table, method: "is", args: ["campus_id", null] });
    }
  });

  it("mantém o prazo aberto no dia local de Alagoas e exclui eventos encerrados", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-02T01:00:00Z"));
    try {
      const { result } = setup();
      await waitFor(() => expect(result.current.scholarships.isSuccess).toBe(true));
      expect(state.calls).toContainEqual({ table: "scholarship_calls", method: "or", args: ["deadline.is.null,deadline.gte.2027-01-01"] });
      expect(state.calls).toContainEqual({ table: "campus_events", method: "or", args: ["ends_at.gte.2027-01-02T01:00:00.000Z,and(ends_at.is.null,starts_at.gte.2027-01-02T01:00:00.000Z)"] });
    } finally { vi.useRealTimers(); }
  });
});