import { describe, expect, it } from "vitest";
import { groupVibes } from "./vibeGroups";

const now = Date.parse("2026-12-08T03:00:00Z");
describe("Vibes por estudante", () => {
  it("agrupa dois momentos do mesmo estudante em um contato e mantém outros separados", () => {
    const groups = groupVibes([
      { id: "2", user_id: "ana", created_at: "2026-12-08T02:00:00Z" },
      { id: "3", user_id: "bia", created_at: "2026-12-08T01:30:00Z" },
      { id: "1", user_id: "ana", created_at: "2026-12-08T01:00:00Z" },
    ], now);
    expect(groups.map(g => g.userId)).toEqual(["ana", "bia"]);
    expect(groups[0].items.map(v => v.id)).toEqual(["1", "2"]);
  });
  it("não exibe momentos que completaram 24 horas, nem datas inválidas ou futuras", () => {
    expect(groupVibes([
      { id: "expired", user_id: "ana", created_at: "2026-12-07T03:00:00Z" },
      { id: "valid", user_id: "ana", created_at: "2026-12-07T03:00:01Z" },
      { id: "invalid", user_id: "bia", created_at: "invalid" },
      { id: "future", user_id: "bia", created_at: "2026-12-09T03:00:00Z" },
    ], now).flatMap(g => g.items.map(v => v.id))).toEqual(["valid"]);
  });
});