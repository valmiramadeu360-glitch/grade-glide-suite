import { describe, expect, it } from "vitest";
import { AREA_LINKS, MAIN_AREAS, getMainTab, getRouteTitle, hasInAppPreviousEntry, isAreaLinkActive } from "./navigation";

describe("navegação principal", () => {
  it("mantém a aba Mercado ativa nos detalhes de anúncios e lojas", () => {
    expect(getMainTab("/marketplace/item/123")).toBe("opportunities");
    expect(getMainTab("/listing/123")).toBe("opportunities");
    expect(getMainTab("/shop/123")).toBe("opportunities");
  });

  it("mantém a aba Comunidades ativa nas mensagens e comunidades", () => {
    expect(getMainTab("/messages")).toBe("connect");
    expect(getMainTab("/community/123")).toBe("connect");
    expect(getMainTab("/communities")).toBe("connect");
  });

  it("não permite que o voltar de um link direto saia do app", () => {
    expect(hasInAppPreviousEntry(0)).toBe(false);
    expect(hasInAppPreviousEntry(undefined)).toBe(false);
    expect(hasInAppPreviousEntry(2)).toBe(true);
  });

  it("identifica páginas internas no título do navegador", () => {
    expect(getRouteTitle("/campus/scholarships/123")).toBe("Campus");
    expect(getRouteTitle("/disciplines/123")).toBe("Disciplinas");
    expect(getRouteTitle("/opportunities")).toBe("Oportunidades");
  });

  it("organiza as cinco áreas sem perder os destinos antigos", () => {
    expect(MAIN_AREAS.map(area => area.label)).toEqual(["Início", "Campus", "Estudar", "Conectar", "Oportunidades"]);
    for (const area of MAIN_AREAS) {
      expect(getMainTab(area.to)).toBe(area.id);
      for (const link of AREA_LINKS[area.id]) expect(getMainTab(link.to.split("?")[0])).toBe(area.id);
    }
    expect(getMainTab("/newsroom/123")).toBe("home");
    expect(getMainTab("/disciplines/123")).toBe("study");
    expect(getMainTab("/campus/scholarships/123")).toBe("opportunities");
    expect(getMainTab("/campus/directory/laboratory/123")).toBe("campus");
    expect(getMainTab("/admin")).toBeNull();
    expect(getMainTab("/campus-other")).toBeNull();
  });

  it("distingue cursos extras e minha loja de suas listas gerais", () => {
    expect(isAreaLinkActive("/disciplines", "?tab=extra&sort=name", "/disciplines?tab=extra")).toBe(true);
    expect(isAreaLinkActive("/disciplines", "?tab=extra", "/disciplines")).toBe(false);
    expect(isAreaLinkActive("/disciplines", "", "/disciplines?tab=extra")).toBe(false);
    expect(isAreaLinkActive("/marketplace/minha-loja", "", "/marketplace")).toBe(false);
    expect(isAreaLinkActive("/marketplace/minha-loja", "", "/marketplace/minha-loja")).toBe(true);
  });

  it("indica a seção correta ao abrir um detalhe ou link antigo", () => {
    expect(isAreaLinkActive("/listing/123", "", "/marketplace")).toBe(true);
    expect(isAreaLinkActive("/newsroom/123", "", "/news")).toBe(true);
    expect(isAreaLinkActive("/community/123", "", "/communities")).toBe(true);
    expect(isAreaLinkActive("/campus/scholarships/123", "", "/campus/scholarships")).toBe(true);
    expect(isAreaLinkActive("/", "?saved=1", "/connect")).toBe(true);
    expect(isAreaLinkActive("/messages", "", "/communities")).toBe(false);
  });
});
