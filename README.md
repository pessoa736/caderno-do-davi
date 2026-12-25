# Caderno do Davi

Caderno de estudo pessoal do Davi nas matérias que ele cursa na ECT/UFRN, feito para ele e talvez para alguns colegas. Semestre 2026.2: **Química Geral**, **Estática**, **Cálculo II**, **Redes II**, **CTS II**, **Deep Learning** e **Expressão Gráfica**. No ar em https://pessoa736.github.io/caderno-do-davi/.

> **Escopo.** Não é um site de todas as matérias da ECT. Entram só as que o autor está cursando, na ordem em que as cursa, não a grade do curso. O projeto se chamava Estudos ECT até 04/12/2026; as chaves do progresso no navegador continuam com o nome antigo para ninguém perder o que já fez.

Prioridades, nessa ordem: **metodologia > velocidade > aparência**. Veja [docs/METODOLOGIA.md](docs/METODOLOGIA.md) e [ROADMAP.md](ROADMAP.md).

## O que tem

**Grade curricular de C&T (`/grade`).** Ferramenta à parte do conteúdo de estudo: as 17 estruturas curriculares ativas do C&T (generalista diurno e noturno e todas as ênfases, de 2024 em diante), tiradas do SIGAA público e conferidas com o PDF da PROGRAD. Lista as matérias por semestre ideal com pré-requisitos, correquisitos, o que cada uma libera, a ementa e as **turmas do próximo semestre** com o horário em português ("segunda e quarta de manhã (M34)") e as vagas reservadas ao curso, sem o nome do docente; desenha a árvore de pré-requisitos a partir das matérias sem requisito, com arrastar e zoom; monta um plano até o fim do curso a partir do que a pessoa já pagou, do que está pagando, das optativas que ela quer e do ritmo escolhido, de "Humanamente impossível" a "Viver pra sempre na ECT", ou com meta de semestres e teto de horas à mão; as vagas de optativa são preenchidas sozinhas com as optativas que mais combinam com a pessoa, cada uma com o motivo escrito e um botão Trocar; o próximo semestre só recebe matéria com turma aberta e que caiba com as outras sem choque de horário; e o critério usa o que ela já pagou, as notas e o que a outra estrutura exige; e calcula MC, FECH, FEPL e IEA pela Resolução nº 016/2023-CONSEPE, mais o IRA antigo da Resolução nº 227/2009, que conta também as reprovações. Cada matéria tem três marcas: **Paguei**, **Pagando** (cursando agora) e **Quero** (optativas). No topo da página, o **PDF do histórico do SIGAA** preenche tudo de uma vez: o site lê o arquivo no próprio navegador, com um leitor de PDF próprio e sem biblioteca, descobre a estrutura da pessoa pelo campo Ênfase e pelas obrigatórias pendentes e troca para ela, marca o que foi pago e o que está sendo pago, troca as linhas da calculadora pelas do histórico, põe o número de períodos e mostra a MC do cabeçalho do histórico ao lado da calculada; dá para desfazer. O arquivo não sai do aparelho. As marcas ficam só no navegador e vão junto no arquivo de `/progresso`. Para atualizar os dados: `python3 scripts/grade/raspar-sigaa.py && python3 scripts/grade/gerar.py raw.json` (cerca de 400 pedidos ao SIGAA, um por vez; se cair, rodar de novo retoma de onde parou). Turmas de um semestre: `python3 scripts/grade/raspar-turmas.py 2027.1` (um pedido só, no portal público do curso).

**Party da grade (`/grade/party`).** Um jogo para montar o próximo semestre com os amigos, sem servidor: os navegadores se conectam direto (WebRTC, com a [Trystero](https://github.com/dmotz/trystero); relays públicos do Nostr só apresentam um ao outro). No lobby cada um põe apelido e avatar e vê as parties abertas; quem cria a party é o host e chama os outros pelo lobby ou por link (com senha, se quiser). Cada um pinta os horários em que está livre, diz quantas horas e quantas matérias quer (ou deixa no automático), vê onde a galera deve estar (a chance de cada um em cada matéria; `src/lib/party-chances.ts`, ajustada em matrículas reais dos dados abertos da UFRN), todos os professores e turmas de cada matéria (`src/lib/party-materias.ts`) e as optativas que o site sugere para completar a semana (`src/lib/party-optativas.ts`); o host roda o motor (`src/lib/party.ts`) e o grupo vota, turma por turma, quem topa pagar junto (Bora vira pacto, Passo tira a matéria). No fim, a semana de cada um, com quem está junto em cada aula. As telas usam a Motion para as animações. A rede fica em `src/lib/party-rede.ts`, as regras e mensagens em `src/lib/party-jogo.ts`, o host e o convidado em `src/lib/party-sessao.ts`; `?rede=local` troca a P2P por BroadcastChannel entre abas, para testes.

**Como isso surgiu.** Em todo tópico, a aba Ler abre com a história do assunto em slides: uma linha do tempo com datas e pessoas e, no fim, alegorias que dizem onde deixam de valer. As fontes estão nas referências de cada matéria.

**Leia antes de praticar, se quiser.** Por padrão Simular, Quiz e Exercícios ficam abertos. Quem prefere se obrigar a ler pode ligar a trava (com confirmação, vale para todos os tópicos, desliga quando quiser): aí essas abas abrem depois do tempo médio de leitura da aba Ler. O cronômetro só conta com a aba Ler aberta, o texto na tela e a tela ligada (o site pede ao aparelho para não apagar). O tempo fica salvo no navegador junto do progresso, e um botão Zerar recomeça a contagem do tópico.

**Vídeos de revisão.** Na página de Química há um vídeo de revisão da unidade, e na de Estática dois: o da unidade 2 e um que junta propriedades geométricas e equilíbrio de corpos rígidos. Todos têm legenda e capítulos: slides com os exemplos resolvidos dos tópicos e narração em voz sintética. São gerados por `scripts/videos/`, e o arquivo fica em `public/videos`.

**Rascunho.** Um botão no canto de toda página, ou na barra de páginas do modo livro, abre um quadro para fazer contas à mão, como no Excalidraw: caneta com pressão (mesa digitalizadora), marca-texto, borracha, linha, seta, retângulo, elipse, zoom, desfazer e PNG. Com caneta, o dedo só move o quadro, então a palma pode encostar. Nada fica salvo: some ao recarregar.

**Modo livro.** O botão Livro, no topo, mostra o site inteiro como um livro em `/livro`: capa, sumário com o número das páginas, uma parte por matéria, uma página por informação e as referências no fim. Os problemas em Lua ficam de fora. A folha tem tamanho fixo, que não muda de uma página para outra; o que não cabe continua na folha seguinte, e virar tem animação. Um ícone discreto no alto troca o formato da folha: A4 em pé, livro, quadrada, A4 deitada ou tela inteira. A página aberta fica no `#hash`, e o mesmo botão, que vira Site, volta ao tópico e à aba equivalentes.


**Estudar sem internet.** No site publicado, a página inicial tem um botão que baixa o caderno inteiro para o aparelho (uns 6 MB de rede), sem os vídeos. A cópia só existe para quem toca no botão, e só é usada quando a rede falha ou demora: com internet, a página é sempre a nova. Cada versão do site é baixada para um cache próprio, e o antigo só sai quando o novo está completo. O service worker é `public/sw.js`, o download é `src/lib/sem-internet.ts`, e a lista de arquivos sai do build (`scripts/offline.mjs`). O site também pode ser instalado como aplicativo (`public/manifest.webmanifest`).

Cada tópico é uma página com abas, na mesma ordem em todas as matérias:

- **Ler** — "Antes de começar", com lembretes do que o tópico supõe (fechado, para quem já sabe passar direto), pergunta-gatilho antes da teoria (efeito de pré-teste), **mapa mental** interativo (SVG, colapsável, rola no celular), teoria curta com perguntas "Pare e responda" no meio, exemplos resolvidos passo a passo, que a pessoa explica com as próprias palavras e refaz com passos apagados, + erros comuns. A página da matéria junta os lembretes de todos os tópicos em "Começando do zero".
- **Simular** — simulação com tarefa prever–observar–explicar.
- **Quiz** — feedback explicativo; alimenta a **revisão espaçada** (Leitner, localStorage).
- **Exercícios** — papel e lápis: resolve, digita o número ou marca o valor exato (15π/2, e³, √2/4), confere; a resolução abre por etapas.
- **Curiosidades** — aplicações reais e curiosidades.
- **Lua** (opcional) — o **Lua Lab**: a conta vira algoritmo. Monta o programa tocando em blocos (alguns são armadilhas; depois de dois erros, dá para ficar com menos blocos), lê a ideia em pseudocódigo, acha o erro num programa quase certo ou escreve no editor. E o **playground** (`/lua/playground`): um programa por tópico que já roda, com uma biblioteca por matéria e saída em gráfico, tabela ou texto, para mudar os números e ver o que acontece. Programar é uma sub-categoria, não o modelo do site.

As abas são navegação (o `#hash` guarda a aba); "Próxima etapa" no fim de cada uma sugere a ordem sem obrigar.

Todas as páginas têm um rodapé discreto com o aviso de que o conteúdo foi escrito com ajuda de IA a partir de livros, normas e textos publicados, a nota de projeto independente e os links para `/sobre`, `/progresso`, `/termos` e o código. A página `/sobre` conta os números do site direto do conteúdo, no build.

A home mostra a revisão do dia e um cartão por matéria, com progresso e a unidade em foco; os tópicos ficam na página da matéria. No celular é tudo uma coluna. No PC a casca vai até 1440 px, as listas viram grade e o tópico ganha a lista de tópicos da matéria à esquerda e, em Full HD, o índice da leitura à direita.

## Conteúdo hoje

- **Química Geral** (10 tópicos): estrutura atômica · ligações químicas · teoria do orbital molecular · forças intermoleculares, líquidos e sólidos · estequiometria · gases ideais · equilíbrio químico · equilíbrio ácido-base e pH · eletroquímica 1 (oxirredução e balanceamento) · eletroquímica 2 (pilhas, potenciais e eletrólise).
- **Estática** (8 tópicos): vetores de força · equilíbrio da partícula · momento · equilíbrio do corpo rígido · centro geométrico e momento estático · centroide por integração e formas irregulares · momento de inércia de área · produto de inércia e eixos principais (círculo de Mohr).

Os quatro últimos de Química (Unidade 3) seguem os livros de Brown e de Atkins & Jones. As equações balanceadas, os E°, ΔG°, Nernst, as massas de Faraday e a série de atividade são recalculados por motores puros em `src/lib/` (`equilibrio`, `acidobase`, `redox`, `eletroquimica`) e conferidos no `npm test`.

**Fontes.** O site não usa slides, listas, provas nem notas de aula dos professores, e as páginas de matéria não citam o nome deles (só a Grade e a Party mostram quem dá cada turma, com a nota dos dados abertos da UFRN): só livros, normas, RFCs e textos publicados, listados no fim de cada matéria. Exemplos e exercícios têm dados próprios ou de tabela. `scripts/check-sobreposicao.py` compara o texto com os PDFs do vault antes de publicar.

- **Cálculo II** (6 tópicos): Unidade 2, derivadas parciais e regra da cadeia · gradiente, derivada direcional e plano tangente · extremos, sela e Lagrange; Unidade 3, sequências · séries e testes de convergência · séries de potência e Taylor. 12 simulações com gráfico (duas por tópico) e 90 questões, do nível 1 ao 5.
- **Redes II** (2 tópicos): roteamento interior (RIP, OSPF, IS-IS) · roteamento exterior (BGP).
- **CTS II** (3 tópicos): desenvolvimento (Lisboa e Sen) · tecnologia social · modulação algorítmica. 7 simulações com gráfico e 45 questões de interpretação, do nível 1 ao 5; sem exercícios numéricos.
- **Deep Learning** (6 tópicos): perceptron e MLP · ativação, perda e backpropagation · aprendizado por reforço · modelos pré-treinados (DINOv2 e SAM) · LLMs: Transformer e atenção · VLMs.
- **Expressão Gráfica** (3 tópicos): vistas ortográficas, linhas e escalas · perspectivas isométrica e cavaleira · cortes, seções e cotagem.

Química e Estática estão completas dentro do cronograma. As outras cinco têm o primeiro lote, escolhido pela prova mais próxima, e o resto do plano de cada uma está na seção 9 do [ROADMAP.md](ROADMAP.md).

**Por unidade.** Cada matéria lista as unidades do SIGAA (`units` no `index.ts`), com o que ainda falta no site e um selo de **foco** que diz onde estudar primeiro. O site é público: não guarda datas de prova nem notas. O `npm test` exige que todo tópico esteja em exatamente uma unidade, na ordem das aulas.

Os quatro últimos de Estática cobrem as propriedades geométricas de seções: centroide e momento estático (figuras compostas e com furo), formas dadas por função (integração) e formas irregulares (método das faixas, com a regra dos trapézios), momento de inércia (Steiner, perfis compostos) e produto de inércia (eixos principais). Contagens por matéria e o que falta: [ROADMAP.md](ROADMAP.md).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · shadcn/ui · Lua 5.3 via [fengari](https://github.com/fengari-lua/fengari) (VM em JS, num Web Worker). Sem banco, sem login: progresso fica no `localStorage`.

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000 (escuta em 0.0.0.0 — dá pra abrir de outro aparelho na rede)
npm run build && npm start
npm run serve      # produção em segundo plano na :3123 (PID file; `npm run serve:stop` derruba sem deixar órfão)
npm test           # valida conteúdo: ids, gabaritos, exercícios, solution == reference (JS e Lua) em todos os testes
npm run typecheck
npm run e2e        # ponta a ponta no celular (exige build recente); ver abaixo
```

No Termux/Android os scripts chamam `node node_modules/...` direto (o shebang `/usr/bin/env` não existe) e usam `--webpack` (Turbopack não tem binário para android-arm64). TypeScript fica fixado em 5.x porque o 7.x é nativo e não tem build Android.

### E2E (`npm run e2e`)

`scripts/e2e/run.sh` sobe `next start` e **um** Chromium headless (viewport 412×892, toque real via CDP), roda `scripts/e2e/e2e.mjs` e derruba tudo ao sair, mesmo se o teste quebrar. Recusa rodar se a porta já responde (processo órfão) ou se o build é mais velho que o código — sem isso o teste passa contra o build antigo sem avisar. Capturas de tela em `.e2e/shots/`. `ONLY=lua npm run e2e` roda uma seção (`rotas`, `leitura`, `exercicios`, `lua`, `playground`, `sims`, `varredura`, `grade`, `party`, `offline`). Precisa de Chromium (no Termux: `chromium-browser`, do tur-repo; outro binário via `CHROME=`).

Para testar o site como ele vai para o GitHub Pages, com a política de segurança (CSP) que o `postbuild` põe em cada página:

```bash
GITHUB_PAGES=true npm run build && E2E_ESTATICO=1 npm run e2e
```

A seção `offline` só roda assim: ela baixa a cópia, derruba o servidor dela e usa o site sem ele. Com `GITHUB_REPOSITORY=pessoa736/caderno-do-davi` no build, testa com o endereço de verdade, dentro de `/caderno-do-davi`.

## Correção do Lua Lab

Tudo acontece no navegador, sem servidor. Cada problema vai para a página com 10 casos ou mais (entradas e saída esperada, calculadas no build a partir do gabarito em `reference`), e o código do aluno roda num Web Worker: o motor tem 8 s para carregar e o programa 4 s para terminar (10 s no playground). O laço sem fim é parado dentro da VM, e o erro diz a linha; se nem isso bastar, a página mata o worker, e a aba não trava. Dentro da VM não há `require`, `io`, `package` nem `debug`. Um texto não passa de 16 MB, e tudo que o programa guarda, de uns 300 MB: aí ele para com "memória cheia" e o número da linha, em vez de derrubar a aba. A comparação usa tolerância relativa.

## Playground e as bibliotecas `ect.*`

As bibliotecas são os arquivos de `src/lua/ect/`, em Lua puro. A página as manda como texto para o worker, e o `require` da VM só conhece estas. `ect.plot` não desenha: anota figuras, tabelas e textos numa lista, que a página transforma em SVG.

Para acrescentar uma função, escreva-a com os comentários que as outras têm (`--- o que faz`, `---@param`, `---@return` e `---@exemplo` com uma chamada pronta): as sugestões do editor, a lista da página e o `npm test` leem dali. O teste cobra documentação de tudo, roda a chamada pronta e, em `scripts/check-playground.ts`, compara o resultado com o motor de `src/lib/` da mesma conta.

Todo tópico precisa de um programa em `src/content/playground.ts`: uma pergunta e um código curto, com linhas de até 60 letras.

## Estrutura

```
src/content/types.ts          esquema de conteúdo (leia antes de escrever conteúdo)
src/content/<materia>/*.ts    um arquivo por tópico
src/content/exercises.ts      exercícios de papel e lápis, por tópico (resposta numérica ou exata + resolução)
src/content/problems/*.ts     problemas, com o gabarito (`reference`) que gera os casos no build
src/content/problems/lua.ts   versão Lua de cada problema: blocos, armadilhas, pseudocódigo, dicas
src/components/sims/*.tsx     simulações (cada uma é um chunk carregado sob demanda)
src/components/topic/*        abas, hook, mapa mental, exemplo resolvido, quiz, exercício
src/content/playground.ts     um programa de partida por tópico, para o playground
src/lua/ect/*.lua             bibliotecas do playground, uma por matéria, e o ect.plot
src/components/playground/*   Lua Lab (blocos / ideia / conserte / editor) e playground
src/lib/lua-pecas.ts          embaralha os blocos, planta o erro do Conserte e tira blocos do Facilitar
src/lib/sem-internet.ts       baixa, atualiza e apaga a cópia do site no aparelho
public/sw.js                  service worker: serve a cópia quando a rede falha
src/lib/exato.ts              lê "15π/2" ou "ln(3/2)", calcula e desenha: as respostas de marcar com valor exato
src/lib/progress.ts           repetição espaçada / progresso
src/lib/lua-harness.ts        executa Lua (fengari) contra os casos; usado pelo worker e pelo `npm test`
src/lib/runner.ts             roda o harness num Web Worker, com os prazos de carga e de execução
src/lib/ect-figura.ts         do que o ect.plot anotou para escala, eixos, legenda e lugar de cada coisa na tela
src/lib/ect-doc.ts            lê a documentação das bibliotecas dos comentários delas
src/lib/node-stub.cjs         stub de módulos de node que o fengari cita (ver next.config.ts)
src/workers/lua.worker.ts     worker do Lua
scripts/check-content.ts      validador do conteúdo (npm test)
scripts/check-playground.ts   a parte do playground: bibliotecas contra motores, exemplos e gráficos
scripts/csp.mjs               põe a CSP nas páginas do site estático (roda sozinho depois do build do Pages)
scripts/offline.mjs           lista os arquivos que o "Estudar sem internet" baixa (idem)
scripts/e2e/                  E2E no celular (npm run e2e)
```

## Adicionar um tópico

1. Crie `src/content/<materia>/<slug>.ts` exportando `topic: Topic`. Além da teoria, todo tópico tem `antes` (2 a 5 lembretes do que ele supõe), `pausa` em pelo menos duas seções e `porque` em cada exemplo resolvido; o `npm test` cobra.
2. Registre no `index.ts` da matéria.
3. Exercícios do tópico em `src/content/exercises.ts` (chave `"<materia>/<slug>"`). Se a conta dá múltiplo de π ou de e, raiz, ln, fração que não acaba ou número comprido, use `alternativas` com o valor exato simplificado, a certa primeiro; número digitado fica para resposta curta ou medida. O `npm test` lê cada alternativa, confere o valor e exige que a conta seja refeita em `scripts/check-content.ts`.
4. Problema com versão Lua: adicione em `src/content/problems/<materia>.ts` (com `reference` e testes ocultos), liste o id em `topic.problemIds` e crie a entrada em `src/content/problems/lua.ts`. Problema sem entrada em `lua.ts` não aparece na interface.
5. (Opcional) nova simulação: componente em `src/components/sims/`, id em `SimulationId` e no `slot.tsx`.
6. `npm test && npm run typecheck && npm run build && npm run e2e`.