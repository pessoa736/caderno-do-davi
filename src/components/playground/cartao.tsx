import { ChartSpline, ChevronRight } from "lucide-react";
import { Link } from "@/components/ui/link";

/** Entrada para o playground, já no exemplo do tópico quando há um. */
export function CartaoPlayground({ exemplo, texto }: { exemplo?: string; texto: string }) {
  return (
    <Link href={`/lua/playground${exemplo ? `?exemplo=${exemplo}` : ""}`} className="flex min-h-12 items-center gap-3 rounded-xl border bg-card p-3 hover:bg-accent/50" data-playground>
      <ChartSpline className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="mr-auto min-w-0">
        <span className="block text-sm font-medium">Playground</span>
        <span className="block text-xs text-muted-foreground">{texto}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
