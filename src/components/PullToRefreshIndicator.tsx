import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function PullToRefreshIndicator({ pull, refreshing, ready }: { pull: number; refreshing: boolean; ready: boolean }) {
  return (
    <div className="flex items-center justify-center overflow-hidden transition-[height] duration-200" style={{ height: refreshing ? 48 : pull }} role="status" aria-label={refreshing ? "Atualizando" : ""}>
      <Loader2 className={cn("h-6 w-6 text-primary", (refreshing || ready) && "animate-spin")} />
    </div>
  );
}