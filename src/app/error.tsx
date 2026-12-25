"use client";
import { Link } from "@/components/ui/link";
import { Button } from "@/components/ui/button";
import { avisarErro } from "@/content/apoio";

/** Uma página que quebrou no navegador: diz o que aconteceu e o que fazer, no lugar da mensagem em inglês do Next. */
export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-3xl space-y-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Esta página quebrou</h1>
      <p className="text-sm text-muted-foreground">O seu progresso continua salvo neste navegador.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={reset}>Tentar de novo</Button>
        <Button variant="secondary" asChild>
          <Link href="/">Voltar ao início</Link>
        </Button>
      </div>
      <p className="text-sm">
        Se acontecer de novo,{" "}
        <a href={avisarErro} className="underline underline-offset-2" rel="noopener noreferrer">
          me avise
        </a>
        .
      </p>
    </div>
  );
}
