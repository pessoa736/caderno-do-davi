"use client";
import { useState } from "react";
import { Md } from "@/lib/md";
import { Button } from "@/components/ui/button";

// Efeito de geração: comprometer-se com um palpite (mesmo errado) antes da explicação
// aumenta a retenção. Por isso o botão só libera depois de escrever algo.
export function Hook({ question, answer }: { question: string; answer: string }) {
  const [guess, setGuess] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2 rounded-xl border bg-muted/30 p-3">
      <Md text={question} className="font-medium" />
      {!open ? (
        <>
          <textarea
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Seu palpite (uma frase já basta)…"
            rows={2}
            className="w-full resize-none rounded-md border bg-background p-2 text-sm"
          />
          <div className="flex gap-2">
            <Button size="sm" disabled={guess.trim().length < 2} onClick={() => setOpen(true)}>
              Comparar com a resposta
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
              Pular
            </Button>
          </div>
        </>
      ) : (
        <div className="space-y-2 text-sm">
          {guess && <p className="rounded-md bg-background p-2 text-muted-foreground">Seu palpite: {guess}</p>}
          <Md text={answer} />
        </div>
      )}
    </div>
  );
}
