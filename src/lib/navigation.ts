import type { NavigateFunction } from "react-router-dom";

export type MainTab = "home" | "campus" | "study" | "connect" | "opportunities";

export const MAIN_AREAS: { id: MainTab; label: string; to: string }[] = [
  { id: "home", label: "Início", to: "/connect" },
  { id: "campus", label: "Campus", to: "/campus" },
  { id: "study", label: "Estudar", to: "/academico" },
  { id: "connect", label: "Conectar", to: "/communities" },
  { id: "opportunities", label: "Oportunidades", to: "/opportunities" },
];

export const AREA_LINKS: Record<MainTab, { label: string; to: string }[]> = {
  home: [{ label: "Feed", to: "/connect" }, { label: "Notícias", to: "/news" }],
  campus: [
    { label: "Visão geral", to: "/campus" }, { label: "RU", to: "/campus/ru" },
    { label: "Biblioteca", to: "/campus/library" }, { label: "Transporte", to: "/campus/transport" },
    { label: "Eventos", to: "/campus/events" }, { label: "Mapa", to: "/campus/map" },
  ],
  study: [
    { label: "Meu semestre", to: "/academico" }, { label: "Disciplinas", to: "/disciplines" },
    { label: "Cronograma", to: "/reminders" }, { label: "Cursos extras", to: "/disciplines?tab=extra" },
    { label: "Edu IA", to: "/assistant" },
  ],
  connect: [{ label: "Comunidades", to: "/communities" }, { label: "Mensagens", to: "/messages" }],
  opportunities: [
    { label: "Explorar", to: "/opportunities" }, { label: "Mercado", to: "/marketplace" },
    { label: "Editais e bolsas", to: "/campus/scholarships" },
    { label: "Minha loja", to: "/marketplace/minha-loja" },
  ],
};

/** Rotas antigas continuam válidas; a organização não altera dados ou permissões. */
export function isAreaLinkActive(pathname: string, search: string, to: string): boolean {
  const [target, query] = to.split("?");
  const params = new URLSearchParams(search);
  if (query) {
    return pathname === target && [...new URLSearchParams(query)].every(([key, value]) => params.get(key) === value);
  }
  if (target === "/disciplines" && params.get("tab") === "extra") return false;
  if (target === "/marketplace" && pathname === "/marketplace/minha-loja") return false;
  if (target === "/connect") return pathname === "/" || pathname === target;
  if (target === "/news") return /^\/(news|newsroom)(\/|$)/.test(pathname);
  if (target === "/communities") return /^\/communit(y|ies)(\/|$)/.test(pathname);
  if (target === "/marketplace") return /^\/(marketplace|shop|listing)(\/|$)/.test(pathname);
  if (target === "/campus") return pathname === target || pathname.startsWith("/campus/directory/");
  return pathname === target || pathname.startsWith(`${target}/`);
}

/** Resolve a aba principal inclusive nas páginas internas de cada módulo. */
export function getMainTab(pathname: string): MainTab | null {
  if (/^\/(opportunities|marketplace|shop|listing|my-shop)(\/|$)/.test(pathname) || /^\/campus\/scholarships(\/|$)/.test(pathname)) return "opportunities";
  if (/^\/campus(\/|$)/.test(pathname)) return "campus";
  if (/^\/communit(y|ies)(\/|$)/.test(pathname) || /^\/messages(\/|$)/.test(pathname)) return "connect";
  if (/^\/(academico|disciplines|extra-courses|reminders|assistant)(\/|$)/.test(pathname)) return "study";
  if (/^\/(news|newsroom)(\/|$)/.test(pathname)) return "home";
  if (pathname === "/" || pathname === "/connect") return "home";
  return null;
}

/** O React Router grava o índice da entrada atual no histórico do navegador. */
export function hasInAppPreviousEntry(historyIndex: unknown): boolean {
  return typeof historyIndex === "number" && historyIndex > 0;
}

/** Volta sem tirar quem abriu um link direto do aplicativo. */
export function goBackOr(navigate: NavigateFunction, fallback: string) {
  if (hasInAppPreviousEntry(window.history.state?.idx)) {
    navigate(-1);
    return;
  }
  navigate(fallback, { replace: true });
}

export function getRouteTitle(pathname: string): string {
  if (pathname === "/" || pathname === "/connect") return "Feed";
  if (pathname === "/opportunities") return "Oportunidades";
  if (pathname.startsWith("/messages")) return "Mensagens";
  if (pathname.startsWith("/communit")) return "Comunidades";
  if (pathname.startsWith("/marketplace") || pathname.startsWith("/listing") || pathname.startsWith("/shop")) return "Mercado";
  if (pathname.startsWith("/news")) return "Notícias";
  if (pathname.startsWith("/campus")) return "Campus";
  if (pathname.startsWith("/academico")) return "Painel acadêmico";
  if (pathname.startsWith("/disciplines")) return "Disciplinas";
  if (pathname.startsWith("/reminders")) return "Cronograma";
  if (pathname.startsWith("/assistant")) return "Assistente";
  if (pathname.startsWith("/settings")) return "Configurações";
  if (pathname.startsWith("/profile")) return "Perfil";
  if (pathname.startsWith("/feedback")) return "Ajuda e feedback";
  if (pathname.startsWith("/admin")) return "Administração";
  return "Página não encontrada";
}
