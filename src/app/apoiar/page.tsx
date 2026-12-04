import type { Metadata } from "next";
import Link from "next/link";
import { avisarErro, opcoesApoio } from "@/content/apoio";

export const metadata: Metadata = { title: "Apoiar o projeto" };

// Página estática (cabe no GitHub Pages): sem script de terceiros, sem rastreamento, sem contador.
// O texto segue o rascunho da Etapa E do ROADMAP: não cobra ninguém, e as formas gratuitas de
// ajudar têm o mesmo peso da doação.
export default function Apoiar() {
  const ativas = opcoesApoio.filter((o) => o.ativo && o.url);
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold">Apoiar o projeto</h1>

      <div className="space-y-3 text-sm">
        <p>
          O Estudos ECT é gratuito e vai continuar sendo: sem anúncio, sem login, nada atrás de pagamento.
        </p>
        <p>
          Eu faço sozinho, entre as aulas, e atualizo a cada semestre. Se o site te ajudou e você quer ajudar a
          mantê-lo atualizado, dá pra contribuir com o valor que quiser, quando quiser. Não contribuir está
          totalmente ok.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Ajudar sem gastar nada</h2>
        <ul className="space-y-2 text-sm">
          <li className="rounded-lg border p-3">
            <a href={avisarErro} className="font-medium underline underline-offset-2" rel="noopener noreferrer">
              Avisar de um erro no conteúdo
            </a>
            <div className="text-muted-foreground">
              Uma conta errada, uma explicação confusa, uma questão com duas respostas certas. Cada aviso
              corrige a página para todo mundo.
            </div>
          </li>
          <li className="rounded-lg border p-3">
            <span className="font-medium">Mostrar o site para um colega</span>
            <div className="text-muted-foreground">Principalmente para quem vai fazer a mesma prova.</div>
          </li>
        </ul>
      </section>

      {ativas.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Quer me pagar um café?</h2>
          <ul className="space-y-2 text-sm">
            {ativas.map((o) => (
              <li key={o.id} className="rounded-lg border p-3">
                <a href={o.url} className="font-medium underline underline-offset-2" rel="noopener noreferrer">
                  {o.nome}
                </a>
                <div className="text-muted-foreground">{o.descricao}</div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-1 text-xs text-muted-foreground">
        <p>
          Sobre o conteúdo: ele foi escrito com ajuda de inteligência artificial, a partir do que os professores de
          cada matéria passaram em aula, nos slides e nas listas, e as respostas dos exercícios são recalculadas por
          um script de teste. O jeito de ensinar está explicado em{" "}
          <Link href="/metodologia" className="underline underline-offset-2">
            Metodologia
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
