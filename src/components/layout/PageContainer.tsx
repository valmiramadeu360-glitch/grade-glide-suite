import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type PageLayout = "standard" | "feed" | "reading" | "dashboard" | "full";

export function getPageLayout(pathname: string): PageLayout {
  if (pathname === "/" || pathname === "/connect") return "feed";
  if (/^\/(newsroom|profile|settings|feedback|assistant|messages)(\/|$)/.test(pathname)) return "reading";
  if (pathname === "/campus/map") return "full";
  if (/^\/(admin|opportunities|marketplace|shop|listing|campus|academico)(\/|$)/.test(pathname)) return "dashboard";
  return "standard";
}

interface PageContainerProps extends HTMLAttributes<HTMLDivElement> {
  variant?: PageLayout;
}

export function PageContainer({ variant = "standard", className, ...props }: PageContainerProps) {
  return <div className={cn("page-container", className)} data-layout={variant} {...props} />;
}