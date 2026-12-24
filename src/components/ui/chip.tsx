"use client";
import { cn } from "@/lib/utils";

/** Botão de filtro que liga e desliga. */
export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn("min-h-9 rounded-full border px-3 py-1 text-left text-sm transition-colors", on ? "border-foreground bg-foreground text-background" : "hover:bg-accent")}
    >
      {children}
    </button>
  );
}

/** Liga ou desliga um item num conjunto, sem mudar o original. */
export const alternar = <T,>(set: Set<T>, v: T): Set<T> => {
  const n = new Set(set);
  if (n.has(v)) n.delete(v);
  else n.add(v);
  return n;
};
