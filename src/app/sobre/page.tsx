import type { Metadata } from "next";
import Link from "next/link";
import { subjects, subjectColor } from "@/content/registry";
import { exercises } from "@/content/exercises";
import { luaSpecs } from "@/content/problems/lua";
import { avisarErro, repositorio } from "@/content/apoio";

export const metadata: Metadata = {
  title: "Sobre",
  description: "O que é o Caderno do Davi, como o conteúdo é feito, o que acontece com os seus dados e quem faz o site.",
};

// Os números são contados do próprio conteúdo no build: a página nunca fica desatualizada.
const topics = subjects.flatMap((s) => s.topics.map((t) => ({ s, t })));
const nQuestions = topics.reduce((n, { t }) => n + t.quiz.length, 0);
const nExercises = Object.values(exercises).reduce((n, xs) => n + xs.length, 0);
const nSims = topics.reduce((n, { t }) => n + (t.simulation ? 1 : 0) + (t.moreSimulations?.length ?? 0), 0);
const nLua = new Set(topics.flatMap(({ t }) => t.problemIds.filter((id) => luaSpecs[id]))).size;

const abas: [string, string][] = [
  ["Ler", "um palpite antes da teoria, o mapa mental, o texto curto e exemplos resolvidos passo a passo."],
  ["Simular", "mexer nos parâmetros depois de prever o que vai acontecer."],
  ["Quiz", "questões com a explicação de cada alternativa; os erros voltam na Revisão nos dias seguintes."],
  ["Exercícios", "conta no caderno, resposta digitada e resolução aberta por etapas."],
  ["Curiosidades", "onde o assunto aparece fora da sala."],
  ["Lua", "opcional: transformar a conta num programa pequeno."],
];

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-semibold">{children}</h2>;
}

export default function Sobre() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 text-[15px] leading-relaxed">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Sobre o Caderno do Davi</h1>
        <p className="text-muted-foreground">
          Um site de estudo das matérias que estou cursando no Bacharelado em Ciências e Tecnologia da UFRN. Ele segue a ordem das aulas
          do semestre e fica aberto para quem estiver nas mesmas matérias.
        </p>
      </header>

      <section className="space-y-3">
        <H2>O que tem aqui</H2>
        <p>
          Hoje são {subjects.length} matérias, {topics.length} tópicos, {nQuestions} questões de quiz, {nExercises} exercícios, {nSims}{" "}
          simulações e {nLua} problemas em Lua:
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {subjects.map((s) => (
            <li key={s.id}>
              <Link href={`/${s.id}`} className={`font-medium underline-offset-2 hover:underline ${subjectColor[s.id]}`}>
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
        <p>
          Nenhuma matéria está completa. Escrevo primeiro o que mais preciso estudar: as matérias e unidades em que estou com mais
          dificuldade, ou com prova mais perto, entram antes. Por isso umas matérias têm muitos tópicos e outras, poucos.
        </p>
        <p>Os tópicos usam as mesmas abas, na mesma ordem. Simular, Exercícios e Lua só aparecem quando o tópico tem esse material.</p>
        <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[7rem_1fr]">
          {abas.map(([a, b]) => (
            <div key={a} className="contents">
              <dt className="font-medium">{a}</dt>
              <dd className="mb-1 text-muted-foreground sm:mb-0">{b}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground">
          O porquê de cada etapa, com as pesquisas por trás, está em{" "}
          <Link href="/metodologia" className="text-foreground underline underline-offset-2">
            Metodologia
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <H2>Como o conteúdo é feito</H2>
        <p>
          Por motivos legais, não usei os materiais disponibilizados pelos professores, como slides, listas, provas e notas de aula: só as
          bibliografias. O texto foi escrito com ajuda de inteligência artificial a partir de livros-texto, normas e textos publicados,
          que cada matéria lista no fim da página dela, nas referências no formato da ABNT. Exemplos e exercícios são feitos aqui, com
          dados próprios ou tirados de tabelas. As respostas dos exercícios não dependem só do texto: um script de teste as recalcula por conta própria,
          roda antes de cada publicação e barra o site se uma conta não bater.
        </p>
        <p>
          Nem todo o texto foi revisado por mim ainda, então pode haver erro. Use o site junto com o material oficial da
          disciplina e, se achar algo errado,{" "}
          <a href={avisarErro} className="underline underline-offset-2" rel="noopener noreferrer">
            me avise por uma issue no GitHub
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <H2>Seus dados</H2>
        <p>
          Não há conta, anúncio, cookie nem ferramenta de rastreamento. O seu progresso, ou seja a fila de revisão, as notas dos quizzes,
          os problemas resolvidos e o tema claro ou escuro, fica guardado só neste navegador, no armazenamento local dele, e não vai para
          nenhum servidor. Por isso, limpar os dados do navegador apaga o progresso, e outro aparelho começa do zero, a não ser que você{" "}
          <Link href="/progresso" className="underline underline-offset-2">
            salve o progresso num arquivo e carregue no outro aparelho
          </Link>
          .
        </p>
        <p>Os programas em Lua também rodam no seu navegador.</p>
        <p>
          As regras de uso e o que o site grava no seu navegador estão em{" "}
          <Link href="/termos" className="underline underline-offset-2">
            Termos de uso e privacidade
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <H2>Por que não tem login</H2>
        <p>
          Login precisa de um servidor ligado o tempo todo e de um banco de dados para guardar contas e progresso. Isso custa dinheiro todo
          mês, e eu não tenho condições financeiras de pagar a hospedagem de um projeto dinâmico. Também não tenho tempo de cuidar de um
          servidor: atualizar, fazer backup, proteger as senhas e os dados de quem usa. Guardar dado pessoal dos outros é uma
          responsabilidade, inclusive legal, que eu prefiro não assumir sem poder cuidar dela direito.
        </p>
        <p>
          Por isso o site é <strong>estático</strong>: são só arquivos prontos, publicados de graça pelo GitHub Pages. Não há servidor meu
          para cair, ser invadido ou vazar dados, porque não há dado nenhum guardado do meu lado.
        </p>
        <p>O preço dessa escolha aparece em três lugares:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            O progresso fica só no navegador em que você estuda. Para levar de um aparelho a outro, ou para não perder,{" "}
            <Link href="/progresso" className="underline underline-offset-2">
              salve e carregue o progresso num arquivo
            </Link>
            .
          </li>
          <li>Não dá para sincronizar sozinho entre celular e computador.</li>
          <li>No Lua Lab, o botão Enviar, que corrige no servidor, não funciona aqui; o Testar funciona normalmente.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <H2>Quem faz</H2>
        <p>
          Eu sou o Davi, estudante de Ciências e Tecnologia na UFRN. O Caderno do Davi é um projeto independente, sem vínculo oficial com a
          UFRN ou a ECT. Meus outros projetos estão no{" "}
          <a href="https://pessoa736.github.io/" className="underline underline-offset-2">
            meu site
          </a>{" "}
          e no{" "}
          <a href="https://github.com/pessoa736" className="underline underline-offset-2" rel="noopener noreferrer">
            GitHub
          </a>
          .
        </p>
        <p>
          O site é estático e fica no GitHub Pages. Por dentro: Next.js e TypeScript, fórmulas com KaTeX e Lua 5.3 rodando num Web Worker
          com o fengari. O{" "}
          <a href={repositorio} className="underline underline-offset-2" rel="noopener noreferrer">
            código é público no GitHub
          </a>
          . O site é gratuito e sem fins lucrativos: não tem anúncio nem pedido de doação.
        </p>
      </section>
    </div>
  );
}
