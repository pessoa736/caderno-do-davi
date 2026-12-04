import Link from "next/link";
import { repositorio } from "@/content/apoio";

// Rodapé de todas as páginas: aviso de origem do conteúdo e links "sobre o projeto".
// Só texto pequeno e apagado, de propósito (ROADMAP, Etapa E): o pedido de apoio tem o mesmo
// peso dos outros links e nunca aparece dentro da trilha de estudo.
// No celular fica empilhado; do notebook para cima o aviso fica à esquerda e os links à direita.
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-shell space-y-2 px-3 py-6 text-xs text-muted-foreground sm:px-4 lg:flex lg:items-start lg:justify-between lg:gap-12 lg:space-y-0 lg:px-6">
        <div className="max-w-2xl space-y-2">
          <p>
            O conteúdo foi escrito com ajuda de inteligência artificial, a partir de livros-texto, normas e, em parte
            das matérias, do material que os professores passaram na turma. A página de cada matéria diz o que foi
            usado. Pode ter erro: confira com o material oficial da disciplina.
          </p>
          <p>Projeto independente de um estudante, sem vínculo oficial com a UFRN ou a ECT. Os professores citados não participaram dele.</p>
        </div>
        <nav aria-label="Sobre o projeto" className="flex flex-wrap gap-x-3 gap-y-1 lg:shrink-0">
          <Link href="/sobre" className="underline-offset-2 hover:underline">
            Sobre
          </Link>
          <span aria-hidden>·</span>
          <Link href="/progresso" className="underline-offset-2 hover:underline">
            Salvar o progresso
          </Link>
          <span aria-hidden>·</span>
          <Link href="/termos" className="underline-offset-2 hover:underline">
            Termos de uso
          </Link>
          <span aria-hidden>·</span>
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
