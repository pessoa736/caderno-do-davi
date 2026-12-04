import Link from "next/link";
import { repositorio } from "@/content/apoio";

// Rodapé de todas as páginas: aviso de origem do conteúdo e links "sobre o projeto".
// Só texto pequeno e apagado, de propósito (ROADMAP, Etapa E): o pedido de apoio tem o mesmo
// peso dos outros links e nunca aparece dentro da trilha de estudo.
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-3xl space-y-2 px-3 py-6 text-xs text-muted-foreground sm:px-4">
        <p>
          O conteúdo foi escrito com ajuda de inteligência artificial, a partir do que os professores de cada
          matéria passaram em aula, nos slides e nas listas. Ainda assim pode ter erro: confira com o material
          oficial da disciplina.
        </p>
        <p>Projeto independente de um estudante, sem vínculo oficial com a UFRN ou a ECT.</p>
        <nav aria-label="Sobre o projeto" className="flex flex-wrap gap-x-3 gap-y-1">
          <Link href="/metodologia" className="underline-offset-2 hover:underline">
            Metodologia
          </Link>
          <span aria-hidden>·</span>
          <a href={repositorio} className="underline-offset-2 hover:underline" rel="noopener noreferrer">
            Código no GitHub
          </a>
          <span aria-hidden>·</span>
          <Link href="/apoiar" className="underline-offset-2 hover:underline">
            Apoiar o projeto
          </Link>
        </nav>
      </div>
    </footer>
  );
}
