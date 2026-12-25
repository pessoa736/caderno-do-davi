import type { Metadata } from "next";
import { Link } from "@/components/ui/link";
import { MB_APARELHO } from "@/lib/sem-internet";
import { avisarErro, repositorio } from "@/content/apoio";

export const metadata: Metadata = { title: "Termos de uso e privacidade" };

// Texto escrito pelo autor do site, sem revisão de advogado. Quando mudar algo aqui, atualize a data.
const ATUALIZADO = "24 de dezembro de 2026";

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-16 text-lg font-semibold">
      {children}
    </h2>
  );
}

export default function Termos() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 text-[15px] leading-relaxed">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Termos de uso e privacidade</h1>
        <p className="text-sm text-muted-foreground">Atualizado em {ATUALIZADO}.</p>
        <p>
          O Caderno do Davi é um projeto pessoal e gratuito de um estudante. Ao usar o site, você concorda com o que está abaixo. Está escrito de
          forma simples de propósito.
        </p>
      </header>

      <section aria-labelledby="o-que-e" className="space-y-3">
        <H2 id="o-que-e">1. O que o site é, e o que não é</H2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Um material de apoio ao estudo, feito por mim, Davi, a partir das matérias que curso na ECT/UFRN.</li>
          <li>
            <strong>Não é um site oficial.</strong> Não tem vínculo com a UFRN, com a Escola de Ciências e Tecnologia nem com qualquer
            departamento.
          </li>
          <li>
            <strong>Os professores das matérias não participaram da criação do site</strong> e não respondem por ele. Por motivos legais, o
            site não usa slides, listas, provas nem notas de aula deles: só as bibliografias.
          </li>
          <li>Não substitui as aulas, o material oficial da disciplina nem o que o professor da sua turma pede na prova.</li>
        </ul>
      </section>

      <section aria-labelledby="conteudo" className="space-y-3">
        <H2 id="conteudo">2. O conteúdo</H2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            O texto foi escrito com ajuda de inteligência artificial e <strong>pode ter erros</strong>. As respostas dos exercícios são
            conferidas por um teste automático, mas o texto não foi todo revisado. Confira com o material oficial antes de confiar numa
            resposta para prova.
          </li>
          <li>O site é oferecido como está, sem garantia de que esteja completo, correto ou no ar o tempo todo.</li>
          <li>
            O texto foi escrito por mim com ajuda de IA, sem copiar o material usado como base. Quando uso a frase de um autor, ela vem entre aspas e com o nome dele. Os livros, normas e textos
            publicados que serviram de fonte estão listados no fim da página de cada matéria, como referências no formato da ABNT NBR
            6023:2018. Citações curtas com autor e origem, para fins de
            estudo, são permitidas pela Lei de Direitos Autorais, Lei 9.610/1998, art. 46, III.
          </li>
          <li>
            Na Grade e na Party, cada turma mostra o professor que o SIGAA público informa e a média da avaliação que os alunos fazem dele no
            SIGAA, publicada pela UFRN nos{" "}
            <a href="https://dados.ufrn.br/dataset/avaliacoes-de-docencia" className="underline underline-offset-2" rel="noopener noreferrer">
              dados abertos
            </a>
            . Quem tem menos de 20 avaliações aparece sem nota. A nota não é minha e não é um julgamento meu sobre o professor. Se você é um
            deles e quer corrigir ou retirar o seu nome,{" "}
            <a href={avisarErro} className="underline underline-offset-2" rel="noopener noreferrer">
              abra uma issue no GitHub
            </a>{" "}
            e eu retiro.
          </li>
          <li>
            A chance que a Party mostra de cada um pagar uma matéria é uma estimativa. Ela usa só números somados de matrículas de alunos do
            C&amp;T, dos mesmos dados abertos: não há dado de nenhum aluno no site.
          </li>
          <li>
            Se você é autor de alguma obra citada e quer que algo seja corrigido ou retirado,{" "}
            <a href={avisarErro} className="underline underline-offset-2" rel="noopener noreferrer">
              abra uma issue no GitHub
            </a>{" "}
            e eu retiro.
          </li>
        </ul>
      </section>

      <section aria-labelledby="navegador" className="space-y-3">
        <H2 id="navegador">3. O que o site guarda no seu navegador</H2>
        <p>
          Para o site lembrar o seu progresso, ele usa o <strong>armazenamento local do navegador</strong>, o localStorage. É um espaço
          dentro do próprio navegador, no seu aparelho; nada disso é enviado para mim nem para outro lugar. O site guarda:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>a fila de revisão: quais questões você respondeu, quantas acertou e quando cada uma volta;</li>
          <li>a melhor nota de cada quiz, os tópicos que você abriu e os problemas Lua que resolveu;</li>
          <li>o código que você está escrevendo em cada problema do Lua Lab;</li>
          <li>se você ligou a trava de leitura e, com ela ligada, o tempo de leitura já contado em cada tópico, que libera Simular, Quiz e Exercícios;</li>
          <li>
            na{" "}
            <Link href="/grade" className="underline underline-offset-2">
              Grade
            </Link>
            : as matérias que você marcou como paga, pagando ou quero, os professores de que você gosta, o ritmo do plano e as notas que você pôs na calculadora de índices;
          </li>
          <li>
            na{" "}
            <Link href="/grade/party" className="underline underline-offset-2">
              Party da grade
            </Link>
            : o seu apelido, o bicho e a cor do avatar, os horários em que você está livre, os seus limites por dia e por semana e as respostas às perguntas sobre as turmas;
          </li>
          <li>a escolha de tema claro ou escuro.</li>
        </ul>
        <p>
          O PDF do histórico que você escolhe na Grade é lido pelo próprio navegador e não é enviado para lugar nenhum. O arquivo não fica
          guardado: ficam só as marcas e as linhas de notas tiradas dele, sem nome, matrícula nem CPF.
        </p>
        <p>
          A Party da grade é um jogo entre navegadores e funciona de outro jeito: veja a seção 4. Ela não guarda nada da party depois que
          a party fecha. Só quando você sai e volta à mesma party o endereço dela fica anotado nesta aba enquanto a página recarrega, por
          até 30 segundos, sem a senha.
        </p>
        <p>
          Se você tocar em Baixar, no quadro Estudar sem internet da página inicial, o navegador guarda também uma cópia das páginas do
          site, de uns {MB_APARELHO} MB, e um programa pequeno do próprio site (um <em>service worker</em>), que abre essa cópia quando a internet falta.
          Sem esse toque, nada disso existe no aparelho. Apagar, no mesmo quadro, tira os dois.
        </p>
        <p>
          Nada disso identifica você: não há nome, e-mail, senha nem identificador de aparelho. Sem esse armazenamento o site funciona, mas
          esquece tudo ao fechar.
        </p>
        <p>Você controla esses dados:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <Link href="/progresso" className="underline underline-offset-2">
              Salvar e carregar o progresso
            </Link>{" "}
            leva o progresso para um arquivo e de volta. Na mesma página dá para pedir ao navegador que não apague esses dados para liberar
            espaço.
          </li>
          <li>Em Revisão, &ldquo;zerar progresso&rdquo; apaga tudo.</li>
          <li>Limpar os dados de sites no navegador também apaga tudo. Em aba anônima, tudo some ao fechar.</li>
        </ul>
      </section>

      <section aria-labelledby="privacidade" className="space-y-3">
        <H2 id="privacidade">4. Privacidade</H2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Não há conta, login, cookie de rastreamento, anúncio nem ferramenta de estatística de visitas.</li>
          <li>O site não carrega fontes, scripts nem imagens de outros serviços: tudo vem do próprio site.</li>
          <li>
            A exceção é a{" "}
            <Link href="/grade/party" className="underline underline-offset-2">
              Party da grade
            </Link>
            , e só quando você toca em entrar no lobby ou numa party. Ela é P2P: o seu navegador fala direto com o dos outros jogadores (WebRTC,
            cifrado de ponta a ponta), e cada jogador vê o endereço IP dos outros. Para os navegadores se acharem, a página se conecta a relays
            públicos do Nostr e a servidores STUN do Google e da Cloudflare; eles veem o seu IP e mensagens de apresentação cifradas, não o
            conteúdo da party. Se a rede de alguém não deixar conectar direto, a conversa pode passar por um retransmissor (TURN) da
            Metered, que vê os endereços IP e o volume de dados, mas não o conteúdo, que continua cifrado. Não há servidor meu no meio e
            nada fica guardado por mim depois que a party fecha.
          </li>
          <li>
            O que vai para a party: apelido, avatar, estrutura, os horários livres e o teto de horas. As marcas da Grade (paga, pagando,
            quero), os professores de que você gosta, os seus limites, as respostas às perguntas e os códigos das optativas sugeridas a você vão só para quem criou a party, que roda a conta. As suas notas não vão: a sugestão é calculada no seu navegador. Os outros veem quantas matérias você pagou, a chance estimada de você pagar cada matéria e, no fim, a grade que saiu e por que você ficou de fora de uma turma (por exemplo, "preferiu outra turma" ou o seu limite por dia).
            Uma party aberta aparece no lobby, com o nome e quantas pessoas tem, para quem estiver no lobby naquela hora. O convite leva o
            código da sala depois do <code>#</code>, que não vai para servidor nenhum; a senha, quando há, não vai no convite.
          </li>
          <li>
            O site é hospedado pelo GitHub Pages. Como todo servidor, o do GitHub recebe o endereço IP de quem acessa, e o GitHub registra
            esse endereço por motivo de segurança, segundo a{" "}
            <a
              href="https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement"
              className="underline underline-offset-2"
              rel="noopener noreferrer"
            >
              declaração de privacidade do GitHub
            </a>
            . Eu não tenho acesso a esses registros.
          </li>
          <li>Os links para outros sites, como o GitHub, seguem as regras desses sites.</li>
        </ul>
      </section>

      <section aria-labelledby="gratuito" className="space-y-3">
        <H2 id="gratuito">5. Gratuito e sem fins lucrativos</H2>
        <p>
          O site é gratuito e não tem fins lucrativos: não há anúncio, conteúdo pago nem pedido de doação. Mantê-lo no ar não custa nada,
          porque a hospedagem de site estático no GitHub Pages é gratuita.
        </p>
      </section>

      <section aria-labelledby="codigo" className="space-y-3">
        <H2 id="codigo">6. Código-fonte</H2>
        <p>
          O{" "}
          <a href={repositorio} className="underline underline-offset-2" rel="noopener noreferrer">
            código está público no GitHub
          </a>{" "}
          para quem quiser ler e aprender com ele. Ainda não há uma licença definida; até haver, para reaproveitar código ou texto do site em
          outro projeto, peça antes.
        </p>
      </section>

      <section aria-labelledby="mudancas" className="space-y-3">
        <H2 id="mudancas">7. Mudanças e contato</H2>
        <p>
          Estes termos podem mudar; a data no topo mostra a última versão. Dúvidas, erros e pedidos de retirada:{" "}
          <a href={avisarErro} className="underline underline-offset-2" rel="noopener noreferrer">
            issue no GitHub
          </a>
          .
        </p>
      </section>
    </div>
  );
}
