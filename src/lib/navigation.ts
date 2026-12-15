import type { NavigateFunction } from "react-router-dom";

export type MainTab = "feed" | "market" | "news" | "utilities" | "communities";

/** Resolve a aba principal inclusive nas páginas internas de cada módulo. */
export function getMainTab(pathname: string): MainTab | null {
  if (pathname.startsWith("/campus")) return "utilities";
  if (pathname.startsWith("/communit") || pathname.startsWith("/messages")) return "communities";
  if (/^\/(marketplace|shop|listing|my-shop)(\/|$)/.test(pathname)) return "market";
  if (/^\/(news|newsroom)(\/|$)/.test(pathname)) return "news";
  if (pathname === "/" || pathname === "/connect") return "feed";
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
