"use client";
import { useState } from "react";
import { Btn } from "./controls";
import { cn } from "@/lib/utils";

/**
 * "Preveja antes de mexer": a pergunta vem primeiro e a simulação só aparece depois do palpite.
 * Usado pelas simulações de Cálculo II; as mais antigas têm a mesma lógica escrita dentro delas.
 */
export function Preveja({ pergunta, opcoes, certa, porque, children }: { pergunta: React.ReactNode; opcoes: string[]; certa: number; porque: React.ReactNode; children: React.ReactNode }) {
  const [p, setP] = useState<number | null>(null);
  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-lg border border-hl/50 bg-hl/10 p-2 text-sm">
        <p>
          <strong>Preveja:</strong> {pergunta}
        </p>
        <div data-preveja className="grid grid-cols-2 gap-1.5">
          {opcoes.map((o, i) => (
            <Btn key={o} disabled={p !== null} onClick={() => setP(i)} className={cn(p === i && (i === certa ? "border-ok bg-ok/20" : "border-bad bg-bad/20"))}>
              {o}
            </Btn>
          ))}
        </div>
        {p !== null && (
          <p className={cn("rounded p-1.5 text-xs", p === certa ? "bg-ok/10" : "bg-bad/10")}>
            <strong>{p === certa ? "Acertou." : `Não: a resposta é ${opcoes[certa]}.`}</strong> {porque}
          </p>
        )}
      </div>
      {p !== null && children}
    </div>
  );
}
