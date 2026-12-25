import { Link } from "@/components/ui/link";
import { Info } from "@/components/ui/info";
import { repositorio } from "@/content/apoio";

// Rodapé de todas as páginas: aviso de origem do conteúdo e links "sobre o projeto".
// Só texto pequeno e apagado, de propósito. Não há pedido de doação: o site é sem fins lucrativos.
// No celular fica empilhado; do notebook para cima o aviso fica à esquerda e os links à direita.
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-shell space-y-2 px-3 py-6 text-xs text-muted-foreground sm:px-4 lg:flex lg:items-start lg:justify-between lg:gap-12 lg:space-y-0 lg:px-6">
        <p className="flex items-center gap-1">
          Feito por um estudante, sem vínculo com a UFRN. Pode ter erro.
          <Info titulo="Sobre o conteúdo">
            <p>
              O conteúdo foi escrito com ajuda de inteligência artificial, a partir de livros-texto, normas e textos publicados. Confira com o
              material oficial da disciplina.
            </p>
            <p>
              Por motivos legais, não usei os materiais disponibilizados pelos professores, só as bibliografias, listadas na página de cada
              matéria.
            </p>
          </Info>
        </p>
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
        </nav>
      </div>
    </footer>
  );
}
