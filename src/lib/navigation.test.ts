import { describe, expect, it } from "vitest";
import { getMainTab, getRouteTitle, hasInAppPreviousEntry } from "./navigation";

describe("navegação principal", () => {
  it("mantém a aba Mercado ativa nos detalhes de anúncios e lojas", () => {
    expect(getMainTab("/marketplace/item/123")).toBe("market");
    expect(getMainTab("/listing/123")).toBe("market");
    expect(getMainTab("/shop/123")).toBe("market");
  });

  it("mantém a aba Comunidades ativa nas mensagens e comunidades", () => {
    expect(getMainTab("/messages")).toBe("communities");
    expect(getMainTab("/community/123")).toBe("communities");
    expect(getMainTab("/communities")).toBe("communities");
  });

  it("não permite que o voltar de um link direto saia do app", () => {
    expect(hasInAppPreviousEntry(0)).toBe(false);
    expect(hasInAppPreviousEntry(undefined)).toBe(false);
    expect(hasInAppPreviousEntry(2)).toBe(true);
  });

  it("identifica páginas internas no título do navegador", () => {
    expect(getRouteTitle("/campus/scholarships/123")).toBe("Campus");
    expect(getRouteTitle("/disciplines/123")).toBe("Disciplinas");
  });
});
