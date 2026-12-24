"use client";
import type { ReactNode } from "react";
import { Info as Icone, X } from "lucide-react";
import { Popover } from "radix-ui";
import { cn } from "@/lib/utils";

/**
 * Botão "i" que guarda a explicação fora da tela: toca, abre um balão; toca fora, some. O que a pessoa precisa ver
 * antes de agir (erro, risco, prazo) não vai aqui, fica escrito na página.
 */
export function Info({ titulo, children, jogo, className }: { titulo: string; children: ReactNode; jogo?: boolean; className?: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        type="button"
        aria-label={`Saiba mais: ${titulo}`}
        data-info={titulo}
        className={cn(
          "-my-2 inline-grid size-9 shrink-0 place-items-center rounded-full align-middle pointer-coarse:-my-3 pointer-coarse:size-11",
          jogo ? "text-[#a99c84] hover:bg-white/10 hover:text-[#f1e6d0]" : "text-muted-foreground hover:bg-accent hover:text-foreground",
          className,
        )}
      >
        <Icone className="size-4" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          collisionPadding={12}
          sideOffset={4}
          data-info-aberto={titulo}
          className={cn(
            "z-[60] max-h-[min(60dvh,var(--radix-popover-content-available-height))] w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-lg border p-3 text-left text-sm font-normal leading-relaxed shadow-lg",
            jogo ? "border-[#3a342a] bg-[#2b2620] text-[#f1e6d0]" : "bg-background text-foreground",
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold">{titulo}</p>
            <Popover.Close aria-label="Fechar" className="-mr-2 -mt-2 grid size-9 shrink-0 place-items-center rounded-full opacity-70 hover:opacity-100">
              <X className="size-4" aria-hidden />
            </Popover.Close>
          </div>
          <div className="space-y-2">{children}</div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
