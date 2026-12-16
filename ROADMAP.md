# Roadmap — Caderno do Davi

Documento vivo. Prioridade fixa: **metodologia > velocidade > aparência**. Itens com checkbox são rastreáveis; nada aqui tem prazo inventado.

> **Escopo.** Este projeto não cobre todas as matérias da ECT. Ele cobre só as que o autor está cursando no semestre 2026.2 (hoje 7: Química Geral, Estática, Cálculo II, Redes II, CTS II, Deep Learning e Expressão Gráfica), e a ordem das matérias, das etapas e dos tópicos abaixo segue a ordem em que ele as cursa, não a grade completa do curso. Item que não consta no cronograma do SIGAA da matéria fica marcado como **fora do cronograma**.

## 1. Estado atual (v0.4)

Sete matérias no site: Química e Estática completas dentro do cronograma, e as outras cinco com o lote 1 e o lote 2 de foco (seção 9). Desde 03/12, cada matéria é organizada pelas **unidades do SIGAA**, com um selo de foco por unidade (seção 10). Cada tópico é uma página com abas (Ler · Simular · Quiz · Exercícios · Curiosidades · Lua), na ordem de `docs/METODOLOGIA.md`. Programar é uma sub-categoria opcional (Lua Lab), não o modelo do site.

| Matéria | Tópicos | Questões de quiz | Exercícios | Lua Lab | Simulações |
|---|---|---|---|---|---|
| Química Geral | estrutura atômica · ligações · orbital molecular · forças intermoleculares, líquidos e sólidos · estequiometria · gases ideais · equilíbrio químico · equilíbrio ácido-base e pH · eletroquímica 1 (oxirredução) · eletroquímica 2 (pilhas, Nernst, eletrólise) | 81 | 93 | 10 | configuração eletrônica · eletronegatividade · diagrama de orbitais moleculares · célula unitária · pressão de vapor · reagente limitante · gás ideal · perturbação de equilíbrio · pH de ácido fraco · balanceamento redox · série de atividade · pilha galvânica · eletrólise (Faraday) |
| Estática | vetores de força · equilíbrio da partícula · momento · equilíbrio de corpo rígido · centro geométrico e momento estático · centroide por integração e formas irregulares · momento de inércia de área · produto de inércia e eixos principais | 56 | 24 | 8 | soma de vetores · equilíbrio de cabos · momento de força · viga biapoiada · centroide composto · faixas (forma irregular ou dada por função) · perfil I · círculo de Mohr |
| Cálculo II | U2: derivadas parciais e regra da cadeia · gradiente e plano tangente · extremos e Lagrange; U3: sequências · séries e testes de convergência · séries de potência e Taylor | 90 | 64 | — | faixa ε · teia de recorrência · somas parciais · teste da integral · Taylor e raio · intervalo de convergência · fatias das parciais · regra da cadeia num caminho · gradiente e derivada direcional · erro da linearização · Lagrange na circunferência · forma quadrática e ponto crítico |
| Redes II | roteamento interior (RIP, OSPF, IS-IS) · roteamento exterior (BGP) | 15 | 13 | — | — |
| CTS II | desenvolvimento (Lisboa e Sen) · tecnologia social (Dagnino; Dagnino e Bagattolli) · modulação algorítmica (Oliveira e Cerqueira) | 45 | — (argumentativa) | — | índice de desenvolvimento com pesos · quantos planetas · agenda decisória AD · escala ótima crescente · acurácia por grupo · variável substituta · ciclo de retroalimentação |
| Deep Learning | perceptron e MLP · ativação, perda e backpropagation | 14 | 14 | — | — |
| Expressão Gráfica | vistas ortográficas, linhas e escalas · perspectivas isométrica e cavaleira · cortes, seções e cotagem | 21 | 20 | — | — |

Infra: Next.js 16 (App Router, SSG) · TS · Tailwind v4 · shadcn/ui · Lua 5.3 via fengari num Web Worker · API de correção · repetição espaçada local · mapas mentais SVG · E2E versionado (`npm run e2e`).

O banco da API tem 27 problemas; 18 têm versão Lua e aparecem na interface, os outros 9 só existem em JavaScript (a API os serve, a interface não).

## 2. Verificado (execução real, 02/12/2026)

- [x] **Leitura antes da prática, e barra de rolagem (07/12, no PC):** em todo tópico, Simular, Quiz e Exercícios ficam com cadeado até cumprir o tempo médio de leitura da aba Ler (`src/lib/leitura.ts`: 200 palavras por minuto, fórmula TeX vale uma palavra a cada 8 caracteres, arredondado para cima em passos de 30 s; hoje de 6 a 15 min por tópico). Aviso e cronômetro fixo no topo da aba Ler. O tempo só conta com a aba Ler aberta, a página visível e em foco, o texto ocupando ao menos 40 % da tela e o Rascunho fora da tela cheia; cada batida soma no máximo 2 s, então aparelho dormindo não conta. A tela é mantida ligada pela Wake Lock API enquanto o tempo pode contar; sem suporte ou com recusa, o aviso diz isso. Escolha do Davi: nada fica salvo, recarregar zera o tempo (sair e voltar ao tópico pela navegação do site mantém). Mudou em 09/12: o tempo fica salvo e há um botão Zerar, seção 13. O validador cobra de 1 a 20 min por tópico; o E2E testa cadeado, contagem, pausa em outra aba e com o texto fora da tela e a liberação, com o relógio acelerado; o resto do E2E entra nas abas com uma variável que só ele define antes de a página carregar. A barra de rolagem ganhou o tema (fina, polegar na cor da tinta, `color-scheme` claro e escuro). E2E de rotas **398/398**, exercícios 2/2, Lua 94/94; Simulações 107/110, com 3 falhas que já existiam antes (rótulos de célula unitária e pH quebrando em duas linhas, e o exercício de ΔG°).
- [x] **Cálculo II do mesmo jeito, e o Rascunho (07/12, no PC):** as 6 simulações perderam o palpite na frente (o gráfico aparece direto; a explicação virou "Resposta do desafio", recolhida embaixo) e o `preveja.tsx` saiu. 6 simulações novas, uma por tópico: teia de aₙ₊₁ = g(aₙ) com a logística, teste da integral com os retângulos por cima e por baixo de 1/xᵖ, intervalo de convergência com as somas parciais no x escolhido, regra da cadeia num caminho circular, erro da linearização (erro/h e erro/h²) e a forma ax² + bxy + cy² com o D. Contas novas em `src/lib/calculo.ts` conferidas no `npm test` (ponto fixo, oscilação da logística em r = 3,2, desigualdade do teste da integral, somas contra a fórmula fechada, extremos de cada série, classificação pelo D). Quiz de 77 para 90: as 45 antigas ganharam nível, 13 novas, 15 por tópico, os 5 níveis em todo tópico e em ordem de nível, cobrados pelo validador; as 8 numéricas novas são recalculadas por conta direta. **Rascunho:** botão flutuante em todas as páginas que abre um quadro de desenho para fazer contas, pensado para mesa digitalizadora: caneta com pressão (`PointerEvent.pressure`, eventos agrupados), marca-texto, borracha de traço inteiro (também na ponta de borracha da caneta), linha, seta, retângulo, elipse, mover, zoom (roda com Ctrl, pinça, botões), desfazer/refazer, fundo quadriculado, pautado ou liso, cores do tema e PNG. Depois que aparece uma caneta, o dedo só move e dá zoom, para a palma não riscar. No celular abre em tela cheia; do tablet para cima fica encaixado à direita e a página anda para o lado. Segue a regra da Etapa F: nada fica salvo; o desenho continua entre as páginas e ao fechar e abrir, mas some ao recarregar. Geometria em `src/lib/rascunho.ts`, conferida no `npm test`; o E2E desenha com caneta de verdade pelo CDP (pressão, palma, pinça, borracha, desfazer, retângulo, fechar e abrir).
- [x] **CTS II: simulações e quiz (07/12, no PC):** 7 simulações com gráfico, sem pergunta na frente (o gráfico aparece direto; a previsão fica no texto acima de cada uma): pesos de um índice de desenvolvimento e quantos planetas (Sen e Lisboa), agenda decisória AD = c.C + g.G + e.E + s.S e escala ótima crescente (Dagnino e Bagattolli; Dagnino), acurácia média × erro por grupo, variável substituta e ciclo de retroalimentação (Oliveira e Cerqueira). Contas em `src/lib/cts.ts`, com dados fictícios e avisados como tal, conferidas no `npm test`. Quiz de 23 para 45 questões (15 por tópico), todas com nível de 1 a 5, em ordem de nível, com 2 no nível 5 por tópico; as duas numéricas são recalculadas pelo modelo. Fatos novos conferidos nos PDFs dos textos (Dagnino, Dagnino e Bagattolli, Oliveira e Cerqueira) e nas notas de Lisboa e Sen no vault; a teoria ganhou o que o quiz novo cobra (processos × oportunidades, resultados de culminância, modelo cognitivo da PCT, construção social). Uma primeira versão tinha 3 "simulações" de classificar afirmações e o gráfico atrás de um palpite; saíram porque eram questionário, não simulação. O validador cobra em CTS a meta da Etapa G sem exercícios, os 5 níveis por tópico e a ordem por nível; de quebra, ganhou a chave que faltava no bloco de Cálculo, que fazia a checagem da Etapa G rodar 64 vezes. E2E de rotas **390/390**, com captura de cada simulação de CTS.
- [x] **Motivo legal e referências ABNT (04/12, no PC):** a página de cada matéria, o livro, o Sobre, os Termos e o rodapé dizem que, por motivos legais, não usei os materiais disponibilizados pelos professores, só as bibliografias. `reference: string` virou `referencias: string[]`, uma obra por entrada no formato da ABNT NBR 6023:2018 (versão corrigida 2:2020, a mais recente), em ordem alfabética, com o título em negrito (`src/components/referencia-abnt.tsx`) e link no "Disponível em". Edições, editoras e páginas conferidas em catálogos de biblioteca e nos PDFs: Thomas 11. ed. 2009; Hibbeler 14. ed. 2017; Beer 11. ed. 2019; Atkins 7. ed. 2018; Brown 13. ed. 2016; Dagnino (org.), Komedi, 2010, p. 53-70 e 265-292; Oliveira & Cerqueira, CGI.br, 2023, p. 281-299; NBR 16752:2020, 16861:2020, 17006:2021, 17067:2022, 17068:2022; RFCs com autor e data; Pacey (1983) entrou porque o texto de CTS o cita. O `npm test` confere destaque, ponto final, "Acesso em" e ordem.
- [x] **Sem material nem nome dos professores (04/12, à tarde, no PC):** por decisão do Davi, o site deixou de usar slides, listas, provas e notas de aula, e tirou o nome dos professores e todo aviso de pedido de permissão; os e-mails aos professores não serão enviados. `teachers` e `teacherMaterial` saíram de `types.ts`; a página da matéria e o livro dizem que só obras publicadas são fonte. Química U3 refeita: 22 exercícios, 6 exemplos resolvidos, 5 questões de quiz, os 17 casos da simulação de redox e os testes do motor ganharam dados próprios (calculados em Python); a simulação de Le Chatelier usa Kc = 0,50 a 700 K para a amônia. CTS: os traços de TS vêm de Dagnino e as três dimensões, de Pacey (1983). DL: base Goodfellow e Nielsen; nenhum trecho de 8+ palavras igual ao ebook da disciplina. EG: saíram as menções à P3 e ao slide. `check-sobreposicao.py`: só sobram 4 citações entre aspas de textos publicados de terceiros. E2E **362/362**, que agora confere que nenhuma página cita professor nem permissão.
- [x] ~~**Aviso de permissão (04/12, no PC):**~~ substituído no mesmo dia: a home diz, abaixo da legenda de Matérias, que estou pedindo permissão aos professores das matérias no ar; o Em breve diz que ainda vou pedir antes de cada uma entrar; a página da matéria e as referências do livro repetem o aviso. E2E **359/359**.
- [x] **Modo livro e nome novo (04/12, no PC):** o projeto virou **Caderno do Davi**, porque "Estudos ECT" passava a ideia de um site de todas as matérias do curso. Repositório e endereço novos: `pessoa736/caderno-do-davi`, https://pessoa736.github.io/caderno-do-davi/. As chaves do localStorage e o `app` do arquivo de progresso continuam `estudos-ect` para não perder o progresso. Botão Livro no topo: `/livro` mostra o site como um livro de 531 páginas, com capa, sumário numerado, uma parte por matéria, abertura de cada parte com o sumário dela, uma página por informação (abertura do tópico, mapa, cada seção, cada exemplo, erros, cada simulação, quiz, exercícios, curiosidades, aplicações) e as referências por matéria no fim. Lua fica de fora. Só a página aberta fica montada; a página vive no `#hash` (`src/lib/livro.ts`), sem nada salvo. Setas do teclado, arrasto para o lado e botões viram a página; o botão vira Site e volta ao tópico e à aba equivalentes. Página gzip: 363 KB. E2E **357/357**, folheando as 531 páginas sem erro nem rolagem lateral.
- [x] **Tema papel e carvão (04/12, no PC):** a partir de duas referências retrô do Davi. Paleta curta: creme e carvão, vermelho #B83A2D de destaque, verde #4E6851 para o certo e ocre para o que a simulação destaca, no lugar do amarelo. As matérias perderam a cor própria: título em tinta, sem faixa colorida, barra de progresso neutra; os tokens `--chem`, `--stat` etc. apontam para a paleta. Contorno por tipo: obrigatória em tinta, optativa verde e dupla, eletiva vermelha e tracejada. Fonte IBM Plex: Sans no texto, Serif nos títulos de página, Mono no código, servida pelo próprio site via `next/font`. Cantos menores, raio de 6 px. Contraste do texto conferido nos dois temas, todos acima de 4,5:1. E2E **347/347**.
- [x] **Sem doação e fontes de Química (04/12, no PC):** a página `/apoiar` e o link do rodapé saíram, para os pedidos de autorização aos professores poderem dizer que o site não tem fins lucrativos; nos Termos, a seção 5 virou "Gratuito e sem fins lucrativos", e o E2E confere que nenhuma página aponta para /apoiar. A página de Química passou a citar também os slides da Unidade 3, que a análise de uso do material mostrou que serviram de base. E2E **347/347**.
- [x] **Gavetas laterais no tópico (04/12, no PC):** abaixo de xl, a lista de tópicos da matéria abre numa gaveta pela aba "Tópicos" na borda esquerda; abaixo de 2xl, o índice da aba Ler abre pela aba "Nesta leitura" na borda direita. `src/components/topic/topic-drawers.tsx`, reaproveitando `TopicList` e `TocList`. Esc, toque fora e o X fecham; tocar num item fecha e navega; o artigo ganhou 8 px de margem lateral abaixo de xl para a aba não cobrir o texto. Conferido a olho em 412 px e em 1366×768. E2E por toque: **347/347**.
- [x] **Termos, porquê do site estático e revisão legal (04/12, no PC):** página `/termos` (termos de uso e privacidade, 7 seções: o que o site é, conteúdo e citações, o que fica no navegador, privacidade e logs do GitHub Pages, apoio, código sem licença, contato), link no rodapé e no Sobre. Sobre ganhou "Por que não tem login": sem dinheiro para hospedagem dinâmica nem tempo para manter servidor. Home e rodapé dizem que os professores não participaram do site. `/progresso` ganhou "Guardar neste navegador", que pede armazenamento persistente (`navigator.storage.persist`). Sobreposição com o material da turma: `scripts/check-sobreposicao.py` compara o texto com os PDFs do vault; 8 trechos de 11 a 15 palavras foram reescritos ou postos entre aspas com autor; sobram 5, todos citação com autor, letra de samba citada ou equação. "Código aberto" virou "código público", porque não há licença. E2E **341/341**.
- [x] **Salvar e carregar o progresso (04/12, no PC):** página `/progresso`, com link no rodapé, na Revisão e no Sobre. Salvar baixa `estudos-ect-progresso-AAAA-MM-DD.json` ou copia como texto; Carregar lê o arquivo ou o texto colado, mostra o que tem e só muda algo depois de Juntar ou Substituir. Leva junto o código do Lua Lab. Funções puras em `src/lib/progress-file.ts`, testadas no `npm test`: ida e volta, juntar sem perder e sem duplicar, arquivo inválido recusado, registro estranho descartado; um erro plantado na junção foi pego. E2E pela interface: copiar, apagar, colar, substituir, juntar, baixar o arquivo de verdade e escolher esse arquivo: **336/336**. Não guarda estado novo: só move o que já estava no navegador.
- [x] **Contorno por tipo de matéria (04/12, no PC):** `category` em cada matéria e em `cursadas.ts`, pela legenda do histórico do SIGAA (sem marca = obrigatória, `*` = optativa, `#` = eletiva). Cartões da home e selos do Em breve: linha cheia de 2 px em tinta = obrigatória, dupla verde = optativa, tracejada vermelha = eletiva, cores em `--cat-*` no globals.css, com legenda abaixo de Matérias e o nome do tipo escrito no cartão e na página da matéria. E2E confere o estilo calculado da borda: **327/327**.
- [x] **Professores, fontes e Em breve (04/12, no PC):** cada matéria tem código do SIGAA, professor da turma e a lista do material da turma usado no site, com o que foi feito dele (`teachers` e `teacherMaterial` em `types.ts`); só entra o que dá para conferir no vault. A home ganhou Em breve com as 14 matérias já cursadas em 2025.2 e 2026.1, de `src/content/cursadas.ts`, que somem sozinhas quando ganham página. Rodapé e `/sobre` deixaram de dizer que todo o conteúdo veio do material dos professores. `npm test` confere código, professor e material; E2E **325/325**.
- [x] **Revisão com recorte (04/12, no PC):** `npm test` e `typecheck` verdes; `ONLY=rotas TOPICOS_NOVOS=<16> npm run e2e`: **322/322**, zero erro de runtime, com as 5 checagens novas da revisão.
- [x] **Layout de PC, página `/sobre` e F.1 (04/12, no PC):** `npm test` verde, 7 matérias, 34 tópicos, 255 questões, 205 exercícios; `npm run typecheck` sem erros; `npm run build` com `/sobre` estática. `ONLY=rotas TOPICOS_NOVOS=<os 16 tópicos das matérias novas> npm run e2e`, com `/sobre` na lista: **317/317**, zero erro de runtime, sem rolagem horizontal em 412 px. Conferido a olho em 1920×1080: home em grade de 4 colunas, matéria em grade de 3 e tópico com lista à esquerda e índice à direita. O índice testado estando na aba Quiz: volta para Ler e para a seção logo abaixo da barra de abas.
- [x] **Rodapé e página `/apoiar` (04/12, no PC):** rodapé em todas as páginas com o aviso de que o conteúdo foi escrito com ajuda de IA a partir do material dos professores, a linha de projeto independente e os links Metodologia · Código no GitHub · Apoiar o projeto. A página `/apoiar` lê as opções de `src/content/apoio.ts`; hoje só o GitHub Sponsors está ligado. `npm test`: 7 matérias, 34 tópicos, 255 questões, 205 exercícios, 27 problemas, 214 fórmulas. `npm run typecheck` sem erros. `npm run build` lista `/apoiar` como estática. `ONLY=rotas npm run e2e` com `/apoiar` na lista: **196/196**, zero erro de runtime. Conferido a olho no navegador.

- [x] **Unidades e lote de foco (03/12, Termux):** `npm test` dá 7 matérias, 34 tópicos, 255 questões, 205 exercícios, 27 problemas e 214 fórmulas TeX. O validador agora exige que todo tópico esteja em exatamente uma unidade, na ordem das aulas; recalcula as 20 respostas novas de Cálculo II por diferença finita e varredura (sem usar as fórmulas da resolução) e as 7 de perspectivas projetando vetores no plano perpendicular a (1, 1, 1). Testado plantando erros: sinal trocado no ex-dp-4, valor exato no lugar do aproximado no ex-ext-6, eixo errado no ex-per-7 e um tópico de Química fora de unidade; os quatro foram pegos. `npm run typecheck` sem erros. `npm run build`: 66 páginas. `GITHUB_PAGES=true npm run build`: 65 páginas em `out/`, com os 5 tópicos novos e sem `/api`. `ONLY=rotas TOPICOS_NOVOS=<16 tópicos> npm run e2e`: **313/313**, zero erro de runtime, incluindo duas checagens novas (Unidade 2 de Cálculo com âncora, tópico, foco e lacunas; home sem nenhuma data dd/mm e sem id repetido).

- [x] **Fórmulas em TeX (KaTeX 0.19 + mhchem):** as 173 linhas `$$` do conteúdo viraram TeX, e 5 equações longas foram quebradas em duas linhas por causa do celular. Química usa `\ce{}`. Agora o md-lite também aceita `$...$` inline. O `npm test` renderiza as 180 fórmulas em modo estrito e procura, no código-fonte, barra simples antes de letra: em string TS, `\sum` vira `sum` sem erro. Testado tirando uma barra de `\\leftarrow`: sem essa checagem o teste passava, com ela pega arquivo e linha. Build: 61 páginas. E2E `ONLY=rotas`: 192/192, 0 erro de runtime. Conferido a olho em 412 px (Estática/produto de inércia e Química/eletroquímica 2): nenhum `.katex-error`, e fórmula longa rola dentro do quadro sem rolar a página.

- [x] **Matérias novas (lote 1, noite de 02/12, no PC, não no Termux):** `npm test` dá 7 matérias, 29 tópicos, 220 questões, 178 exercícios e 27 problemas. Dois blocos novos do validador recalculam, por conta direta e independente da escrita, as 20 respostas de Cálculo II e as 37 de EG, Redes II e DL, incluindo um Dijkstra próprio e o backprop de um neurônio. Os dois foram testados plantando uma resposta errada (ex-tay-7 e ex-igp-3), e o validador pegou. Também cobram o piso das matérias novas: quiz ≥ 6, exemplo resolvido, mcq com 4 alternativas e slug válido. `npm run typecheck` sem erros. `npm run build`: 61 páginas. `GITHUB_PAGES=true npm run build`: 60 páginas em `out/`, com as 5 matérias. `ONLY=rotas TOPICOS_NOVOS=<11 tópicos> npm run e2e` (Chromium do PC, 412×892): **277/277**, zero erro de runtime. As seções `exercicios` e `lua` do E2E não rodaram nesta rodada.

- [x] `npm test` — 2 matérias, 18 tópicos, 137 questões, 117 exercícios, 27 problemas; `solution` == `reference` em todos os testes. Os 18 problemas Lua, montados a partir dos blocos, passam em todos os casos no fengari (node), e cada um dos 48 distratores, no lugar do bloco correspondente, quebra algum teste (distrator sem bloco correspondente vira erro do validador). Exercícios: ids únicos, resposta finita, tolerância > 0, resolução não vazia, todo tópico tem exercícios. Os motores de Química (`src/lib/equilibrio.ts`, `acidobase.ts`, `redox.ts`, `eletroquimica.ts`, `om.ts` e `cristal.ts`) são conferidos contra o gabarito da lista do professor (equações balanceadas, E°, ΔG°, Nernst, massas de Faraday, série de atividade), e as respostas escritas de 50 exercícios de Química são recalculadas pelo validador (pelo motor ou por conta direta). O `om.ts` reproduz ordem de ligação e desemparelhados de 14 diatômicas e íons; o `cristal.ts` calcula a densidade de 10 metais a partir da aresta medida da célula, dentro de 1 % da tabelada.
- [x] `npm run typecheck` sem erros.
- [x] `npm run build` (webpack, Termux) — 45 páginas estáticas + 3 rotas de API. O export estático do Pages (`GITHUB_PAGES=true npm run build`) gera 40 páginas em `out/`, com as 4 rotas novas de Química e sem `/api`.
- [x] API (servidor de produção local): lista os 21 problemas; `GET` não vaza `reference` nem o esperado dos testes ocultos nem a solução; resposta errada → 0/N sem solução nos 21; id inexistente → 404; corpo inválido ou número de resultados errado → 400. A varredura foi feita com os 21 problemas de então: os 4 novos de Química passam só pelo E2E do Lua Lab (Testar e Enviar), sem essa varredura.
- [x] `npm run e2e` — rodada completa de 02/12, com os 18 tópicos: **398/398 checagens**. A rodada completa anterior (16 tópicos) deu 343/347, com 4 falhas de tempo no Lua Lab que não se repetiram. As 4 que falharam (Lua Lab: `Testar`/`Enviar` sem resposta no tempo em `quimica-geometria-vsepr`, `quimica-massa-molar` e `estatica-tracoes-dois-cabos`, todos problemas antigos) passaram na reexecução só da seção `lua` (**84/84**). A rodada completa levou cerca de 25 min, contra 1 a 3 min por seção; a causa não foi investigada. Chromium headless em 412×892 com toque real (`Input.dispatchTouchEvent`), zero erro de runtime incluindo erros de Web Worker:
  - 24 rotas: sem exceção, sem rolagem horizontal (medida contra os 412 px emulados: em emulação mobile o `innerWidth` cresce junto com o conteúdo, então comparar com ele nunca dispara);
  - 18 tópicos: as 6 abas aparecem, nenhuma das 6 tem rolagem horizontal e a simulação renderiza;
  - exercícios: resposta certa abre a resolução; errada dá feedback sem entregar o resultado;
  - Lua Lab: os 18 problemas montados tocando nos blocos chegam a N/N nos testes ocultos e só então mostram a solução de referência; bloco certo + armadilha no fim não passa; no editor, laço infinito vira "Tempo esgotado" em menos de 7 s, erro de sintaxe mostra a mensagem do Lua, código válido roda;
  - simulações de seção plana (centroide composto, faixas, perfil I, círculo de Mohr): leituras conferidas contra cálculo independente em Python (x_C = 19,3 cm na placa furada; erro de área +3,13 % com 4 faixas e +0,78 % com 8; Ī_x = 449,3 cm⁴; I_máx = 492 cm⁴ a 45°), controles acionados pelo teclado no thumb do slider, e nenhum valor do quadro de leituras quebra em duas linhas;
  - simulações de Química (diagrama de OM, célula unitária, pressão de vapor, equilíbrio, pH, balanceamento redox, série de atividade, pilha galvânica e eletrólise): leituras conferidas contra Python (O₂: ordem 2 e 2 desemparelhados; B₂ muda de magnetismo sem a mistura s-p; Cu CFC → 74,05 % e ρ ≈ 8,93 g/cm³; água a 34 kPa → 71,33 °C; N₂O₄ ⇌ 2 NO₂: Q = 2K ao comprimir; acético 0,10 mol/L → pH 2,875 e 1,333 % ionizado; Zn | Cu → E° = 1,1 V e E = 1,041 V com [Cu²⁺] = 0,010 mol/L; Cu a 20 A por 30 min → 11,85 g), palpite antes do resultado e nenhum valor nem rótulo do quadro quebra em duas linhas.
- [x] Processos: o E2E sobe 1 servidor + 1 Chromium (cerca de 8 processos) e termina sem sobra. Pico total de 25 a 30 processos nas rodadas de hoje (o limite do Android é 32; não rode outros comandos em paralelo).
- [x] Segundo achado do navegador: a navegação anterior/próximo do rodapé do tópico usava botões que não quebram linha (`shrink-0`) e, com o título "Centroide por integração e formas irregulares", a página chegava a 545 px num viewport de 412. Virou links em grade de 2 colunas que quebram linha. O teste de rolagem horizontal antigo não via isso (ver acima).
- [x] Bug pego só pelo navegador: o Lua Lab estava morto no build (o worker quebrava ao carregar o fengari, e o `npm test` não vê isso porque roda no node). Corrigido com stub de módulos de node (`src/lib/node-stub.cjs` + regra no `next.config.ts`) e handshake `ready` do worker.

## 3. Implementado mas não verificado

- [ ] Toque com dedo no aparelho (o E2E usa eventos de toque do CDP em emulação mobile, não o dedo) — inclui os sliders das simulações.
- [ ] Lua Lab fora do Chromium (Firefox/Safari mobile).
- [ ] Tema claro/escuro visualmente em todas as simulações.
- [ ] Revisão espaçada ao longo de dias reais (lógica revisada, não exercitada com o relógio).
- [ ] Acessibilidade: leitor de tela, foco por teclado nas simulações, contraste.
- [ ] Desempenho medido (Lighthouse/Web Vitals) — a arquitetura favorece (SSG + simulação em chunk separado), mas não há número.
- [ ] Conteúdo das 5 matérias novas: números conferidos em Python e pelo `npm test`, mas texto escrito por IA e sem revisão humana contra os slides. Visual das páginas novas não conferido no celular, só no E2E.
- [ ] Lote de foco de 03/12 (Cálculo II U2, CTS U1, EG perspectivas): mesma situação. Cálculo II U2 foi escrito a partir do resumo da unidade no vault e do Thomas, sem os slides das aulas. CTS U1 segue as notas do vault sobre Lisboa e Sen.
- [ ] Conteúdo novo de Química (equilíbrio, ácido-base, eletroquímica 1 e 2): números conferidos contra o gabarito da lista do professor (`npm test`) e em Python, mas texto escrito por IA e sem revisão humana contra os slides. As 6 simulações novas foram vistas só em screenshots do E2E (412×892), sem o dedo no aparelho.

## 4. Riscos e pontos de atenção

- **Conteúdo escrito com IA**: números foram recalculados (exercícios e quiz conferidos em Python na escrita), mas precisa de revisão humana contra as ementas da ECT/UFRN e as listas dos professores. Curiosidades a conferir: ponte Rio–Niterói (classificação do vão), foto da ponte Forth com Kaichi Watanabe (1887), desafio da catenária (1690/1691), fração de N proteico vindo do Haber–Bosch (estimativa de Smil). Nos tópicos de centroide e inércia, as curiosidades com nome ou data (Arquimedes, Fosbury, Gömböc, Kepler e a regra de Simpson, tábua babilônica de Ossendrijver, Mohr 1882, Euler e Chandler, Galileu, raio metacêntrico, centro de gravidade a 55–57 % da altura) foram conferidas na Wikipédia em inglês e no artigo da Science; ficam sem fonte: o balanceamento de roda (contrapesos nos dois lados do aro), o centro de gravidade mais alto em criança pequena (só slides de cinesiologia) e o segmento de parábola de Arquimedes (Livro II).
- **Química, Unidade 3 (curiosidades e aplicações)**: datas e nomes conferidos na Wikipédia em inglês — Sørensen (1909, Laboratório Carlsberg; notação atual em 1924), Daniell (1836; 1,10 V), Davy (K e Na em 1807; Ca, Sr, Ba, Mg e B em 1808; proteção catódica em 1824, HMS Samarang), Hall e Héroult (1886; 940–980 °C), Planté (1859), Haber–Bosch, Le Chatelier (1884), processo de contato, pH do suco gástrico (1 a 3), cor da hortênsia e chuva ácida (pH 4–5). Nos tópicos de orbital molecular e de sólidos/líquidos, conferidos na Wikipédia em inglês: O₂ líquido preso entre os polos de um ímã, Mulliken (Nobel de 1966), polônio α em rede cúbica simples (a = 335,2 pm), gálio (29,76 °C), tungstênio (3 422 °C), W. L. Bragg (Nobel de 1915 aos 25 anos), Everest (34 kPa e 71 °C), panela de pressão (100–121 °C), Gerridae e diamante. **Sem slides do professor no vault para as Unidades 1 e 2** (as pastas `sources/` estão vazias): esses dois tópicos seguem o resumo da unidade no vault e os livros-texto, não o material da aula. Ficam sem fonte consultada: a faixa de pH da piscina (7,2–7,8) e o pKa ≈ 7,5 do HOCl, a cor laranja → verde do bafômetro de dicromato e os textos de antiácido e calagem (conhecimento geral). A lista de eletroquímica do professor tem dois pontos que não batem com o cálculo: 5b (CrO₄⁻ no lugar de CrO₄²⁻) e item 12 (2,36 V, que é 2,3657 V cortado).
- **Matérias novas, fontes e divergências.** CTS II segue os PDFs do vault: Dagnino (2014), Dagnino e Bagattolli ("Como transformar a TS em política pública?", p. 264–291) e Oliveira e Cerqueira. No texto de Oliveira e Cerqueira, o deepfake de *A Pequena Sereia* é atribuído a "Chloe Bailey", mas a atriz do filme é Halle Bailey, e o site usa Halle. O mesmo texto diz que a EBIA foi publicada em 2020, mas a própria referência dele e o site usam 2021. Na fórmula AD = 21 % + 40 % + 37 % + 2 % (alocação do MCT, 2007), o pareamento dos 98 % entre comunidade, governo e empresa é ambíguo no texto, e o site só cita o s.S = 2 %. Conferidos na web: Gender Shades (MIT News, 0,8 % × 34,7 %), P1MC (ASA, 2003, 16 mil litros) e o sequestro do YouTube (estudo de caso do RIPE NCC, 24/02/2008). A primeira versão do BGP aparece como "dois guardanapos" no Computer History Museum e como "três" em outras fontes, e o site diz isso. Não conferidos: IX.br São Paulo "entre os maiores do mundo", Mark I Perceptron com 20 × 20 fotocélulas e Monge como "segredo militar" (conhecimento geral). **Vault com erro:** `expressao grafica/unidade1/unidade1.md` dizia que no 1º diedro a vista superior fica acima da frontal, o que é o 3º diedro, e trocava os fatores da cavaleira e da cabinet. O site segue a NBR 17006; corrigir o vault antes da P4.
- O fengari no navegador depende de um stub dos módulos de node (`src/lib/node-stub.cjs`, regra do `next.config.ts`). Atualizar Next ou fengari pode quebrar o worker sem o `npm test` perceber; o `npm run e2e` pega.
- Questões numéricas com sinal (convenção de momento/força) exigem sinal correto; o placeholder avisa, mas pode frustrar.
- Progresso só no `localStorage`: trocar de navegador/celular perde tudo.
- Notas dos testes ocultos aparecem quando o caso falha (servem de dica — decisão consciente).
- A API ainda devolve `starter` em JavaScript e guarda 9 problemas sem versão Lua (lixo de uma fase anterior).

## 5. Lacunas de engenharia

- [x] E2E versionado no repo (`scripts/e2e/`, `npm run e2e`), com limpeza garantida e recusa a rodar contra build velho ou porta ocupada.
- [x] `"type": "module"` no package.json.
- [x] Validar a estrutura de `src/content/exercises.ts` no `npm test` (ids únicos, resposta finita, tolerância > 0, resolução não vazia, todo tópico com exercícios). A conferência numérica das 36 respostas foi feita em Python na escrita e não está no repo.
- [x] CI (GitHub Actions): `.github/workflows/nextjs.yml` roda `npm test` e `npm run typecheck` antes do build e só publica no GitHub Pages se os dois passarem. O Node subiu de 20 para 24, porque o `npm test` roda `.ts` direto no node e o 20 não remove tipos. **Não verificado no GitHub**: o arquivo foi editado localmente e ainda não passou por um push.
- [x] Deploy estático no GitHub Pages: https://pessoa736.github.io/estudos-ect/ respondeu 200 em 02/12, com 12 tópicos (a Química da Unidade 3 ainda não foi enviada). Não há API no Pages; pelo código, o `Enviar` do Lua Lab fica desligado lá (não testei no ar). Vercel só se a correção no servidor fizer falta.
- [ ] Rate limit simples na rota `submit` se for público (só vale fora do Pages, onde há API).

## 6. UX/UI — pendências (adiadas de propósito, conteúdo vem antes)

- [ ] Barra de abas do tópico: 6 abas passam dos 412 px e a última (Lua) some no scroll horizontal. Testar só ícone nas inativas, grade 3×2 ou degradê nas bordas.
- [x] Home: o texto da trilha citava "programar" como etapa; agora diz que programar em Lua é opcional, no fim (04/12).
- [x] **Layout para PC, pensado no Full HD (04/12).** A casca do site vai até 1440 px (`max-w-shell` no `globals.css`); texto corrido continua em `max-w-3xl`. Home e página da matéria viram grade de cartões. No tópico, do notebook largo para cima (`xl`, 1280 px) entra a lista de tópicos da matéria à esquerda; em tela muito larga (`2xl`, 1536 px, o Full HD) entra à direita o índice da aba Ler, que volta para Ler se outra aba estiver aberta. O texto do tópico nunca passa de 48rem. Abaixo de `lg` nada muda, a não ser a home da F.1.
- [ ] Conferir o layout de PC em 1366×768, o notebook mais comum, e com zoom do navegador em 125%.
- [ ] Mapa mental no primeiro viewport do celular corta nós à direita: ajustar zoom/ajuste à largura.
- [ ] Lua Lab: avaliar se a barra fixa (Testar/Enviar/Dica) atrapalha a leitura dos blocos em telas pequenas (ela sobrepõe o conteúdo enquanto rola).
- [ ] Rota `/playground` e item "Lua" do menu: renomear a rota para `/lua`.
- [ ] Favicon (hoje `/favicon.ico` dá 404).
- [ ] Passar a skill `ui-ux-pro-max` (arquivada no Hermes, aguardando o Davi decidir reativar) em todas as telas.

## 7. Próximas etapas

### Etapa A — fechar Química e Estática
- [ ] Química: termoquímica (Hess, entalpia de formação) + sim de calorimetria. **Fora do cronograma**: as aulas 01–23 de Química Geral 2026.2 no SIGAA não incluem.
- [x] Química: equilíbrio químico (Kc, Kp, Q, tabela ICE, Le Chatelier) + sim de perturbação, 10 exercícios e problema Lua (`quimica-equilibrio-ice`).
- [x] Química: equilíbrio ácido-base e pH (Kw, Ka, Kb, tabela ICE) + sim de pH, 11 exercícios e problema Lua (`quimica-ph-acido-fraco`). Não estava na lista original; a lista de equilíbrio e a revisão da Unidade 3 no vault pedem.
- [x] Química: Eletroquímica 1 (Nox, balanceamento por semirreações em meio ácido e básico, série de atividade) e 2 (pilhas, E°, ΔG°, K, Nernst, eletrólise, Faraday) + 4 sims, 23 exercícios e 2 problemas Lua.
- [ ] Química: cinética (lei de velocidade, Arrhenius). **Fora do cronograma** (idem).
- [x] Química: lacunas frente ao cronograma do SIGAA fechadas com 2 tópicos, na ordem das aulas: **Teoria do Orbital Molecular** (aula 08; sim de diagrama de OM, 8 exercícios, problema Lua `quimica-ordem-ligacao`) e **Forças Intermoleculares, Líquidos e Sólidos** (aulas 09–12, com ligação metálica; sims de célula unitária e de pressão de vapor, 9 exercícios, problema Lua `quimica-densidade-cristal`). Os dois entram entre ligações e estequiometria. O tópico de gases ideais continua, embora gases não conste nas aulas 01–23.
- [ ] Estática: treliças (método dos nós/seções) + sim de treliça. **Fora do cronograma**: Estática 2026.2 tem só a Unidade 1 (vetores, equilíbrio de ponto material, momento, redução de sistemas) e a Unidade 2 (propriedades geométricas e inércia).
- [x] Estática: centro geométrico, momento estático, centroide por integração e de formas irregulares, momentos e produto de inércia (4 tópicos, 4 sims, 4 problemas Lua).
- [ ] Estática: atrito seco + sim de plano inclinado. **Fora do cronograma** (idem).
- [ ] Estática: esforços internos / diagramas V e M com carga distribuída. **Fora do cronograma** (idem).
- **Saída:** cada tópico com quiz ≥ 6, 3 exercícios, 1 problema Lua, `npm test` e `npm run e2e` verdes.

### Etapa B — demais matérias do semestre (mesma trilha)
Plano detalhado, tópico a tópico e na ordem do cronograma do SIGAA, na **seção 9**. Resumo:
- [x] Cálculo II — lote 1: Unidade 3 (sequências, séries e testes, séries de potência e Taylor).
- [x] Redes II — lote 1: roteamento interior e exterior.
- [x] CTS II — lote 1: tecnologia social e modulação algorítmica.
- [x] Deep Learning — lote 1: perceptron e MLP; ativação, perda e backpropagation.
- [x] Expressão Gráfica — lote 1: vistas ortográficas; cortes e seções (com escalas, linhas e cotagem).

### Etapa C — Lua Lab
- [ ] Versão Lua dos 9 problemas que ficaram só em JavaScript, ou aposentá-los e limpar `starter`/banco.
- [ ] Problemas "debug": código com bug plantado para corrigir.
- [ ] Blocos com indentação a montar (Parsons com indentação) e versão adaptativa que oferece menos blocos após erros.
- Decisão de 02/12: programação só em Lua, pseudocódigo ou blocos, com foco em toque. Python/Pyodide e CodeMirror saem do escopo.

### Etapa D — metodologia, refinamentos
- [ ] Exemplos com passos apagados progressivamente (faded examples).
- [ ] "Explique com suas palavras" (autoexplicação) após cada exemplo.
- [ ] Exportar/importar progresso (JSON) para trocar de aparelho.
- [ ] PWA offline (estudar no ônibus sem internet).

### Etapa E — página de apoio
Planejada para depois da revisão humana do conteúdo. Em 04/12 o autor decidiu antecipar o rodapé e a página, com o aviso de IA no rodapé no lugar da revisão: quem lê sabe de onde o texto veio.

- [x] Página `/apoiar`, estática (cabe no GitHub Pages; links com `next/link`, por causa do `basePath`). Sem API, sem script de terceiros, sem rastreamento.
- [x] Texto curto que não cobra nada de ninguém, a partir do rascunho abaixo; as formas gratuitas de ajudar vêm antes da doação.
- [x] ~~Opções de doação numa lista em `src/content/apoio.ts`~~ retirado em 04/12: o site não pede doação. Era: opções de doação numa lista em `src/content/apoio.ts`: para ligar uma nova, preencher a URL e trocar `ativo` para `true`. Ligado hoje: **GitHub Sponsors**. O perfil `github.com/sponsors/pessoa736` ainda não foi aprovado; até lá o link cai no perfil comum do GitHub.
- [ ] Pix com chave aleatória (não expõe CPF nem e-mail), QR code e "copia e cola" na própria página, qualquer valor.
- [ ] Ko-fi ou equivalente para café avulso; conferir taxas antes de escolher.
- [x] Rodapé mínimo: aviso de IA, projeto independente e "Metodologia · Código no GitHub · Apoiar o projeto", em texto pequeno e apagado, fora da barra fixa do topo.
- [ ] `.github/FUNDING.yml` com `github: pessoa736`, só depois que o Sponsors for aprovado.
- **Saída:** a página existe e o rodapé aponta para ela; mais nada no site muda.

Como colocar sem forçar:
- Só texto. Sem botão colorido, ícone, animação, selo ou contador; o mesmo peso visual dos outros links do rodapé. Nada no cabeçalho, que é a navegação de estudo (Revisão, Lua, tema).
- Nada dentro da trilha de estudo: sem pop-up, banner, barra fixa nem pedido depois do quiz ou entre as abas. Quem está no meio de um exercício não é interrompido, o que casa com a regra do projeto de não ter gamificação vazia.
- Sem lembrete: o site não guarda "já viu o pedido", não conta visitas e não repete.
- Sem meta de arrecadação, barra de progresso nem mural de apoiadores (pressão social). Agradecimento público só com o consentimento de cada pessoa.
- A brincadeira do "me pague um café" fica na própria página, para quem já decidiu clicar. O link do rodapé é neutro ("Apoiar o projeto").
- Na página, as formas gratuitas de ajudar têm o mesmo peso da doação: avisar de um erro no conteúdo e mostrar o site a um colega.
- Troca aceita: sendo tão quieto, arrecada pouco. O objetivo é manter o site atualizado, não maximizar doação.

Rascunho do texto da página:
> **Apoiar o projeto**
> O Estudos ECT é gratuito e vai continuar sendo: sem anúncio, sem login, nada atrás de pagamento.
> Eu faço sozinho, entre as aulas, e atualizo a cada semestre. Se o site te ajudou e você quer ajudar a mantê-lo atualizado, dá pra contribuir com o valor que quiser, quando quiser. Não contribuir está totalmente ok. Avisar de um erro no conteúdo ou mostrar o site pra um colega também ajuda muito.
> Quer me pagar um café? A chave Pix está aqui: [QR code] [copia e cola] · [meu perfil]

Antes de ativar:
- [ ] Conferir o que muda ao receber doação como pessoa física (imposto de renda e imposto estadual sobre doação). Não é aconselhamento: é ir ver antes.
- [x] Deixar escrito que o projeto é independente, sem vínculo oficial com a UFRN/ECT, e sem usar logo ou marca da universidade. Está no rodapé.
- [x] Nada do material dos professores no site (04/12): slides, listas, provas e notas de aula saíram como fonte; exemplos e exercícios que usavam dados deles foram refeitos com dados próprios. Conferido com `scripts/check-sobreposicao.py` contra os PDFs do vault e, em Deep Learning, contra o ebook público da disciplina. Sem isso, não há o que pedir pelo art. 46, IV da Lei 9.610/1998.
- [ ] Escolher licença: código, por exemplo MIT, e texto, por exemplo CC BY 4.0. Até lá, `/termos` diz que não há licença. Pedir dinheiro em cima de material dos outros é o pior jeito de começar.

### Etapa G — conteúdo do zero ao ultra difícil (pedido de 04/12)
O objetivo: cada matéria começa do nada absoluto, supondo que a pessoa não sabe nada, sem soar forçado, e sobe até questões de prova difíceis. Ordem de trabalho: as matérias com prova mais perto primeiro, que hoje são Cálculo II, Expressão Gráfica, Estática e Química.

- [ ] **Níveis de dificuldade nas questões e exercícios:** campo `nivel` de 1 a 5 (fácil, médio, difícil, muito difícil, ultra difícil) em cada questão e exercício, exibido como rótulo discreto e usado para ordenar dentro do tópico. O validador cobra que cada tópico tenha os 5 níveis.
- [ ] **Mais questões por tópico:** passar de 6 a 8 para 12 a 15, com pelo menos 2 no nível 5. Distratores continuam sendo erros conceituais reais.
- [ ] **Bancos maiores:** mais exercícios numéricos por tópico, de 5 a 9 para 10 a 15, todos recalculados no `check-content.ts`; mais problemas na API, cada um com versão Lua.
- [ ] **Mais simulações:** pelo menos uma por tópico com conta. Primeiras candidatas: Taylor e raio de convergência em Cálculo, peça 3D com as vistas em EG, treliça e cabos em Estática.
- [ ] **Trilha "do zero":** um tópico 0 por matéria com os pré-requisitos, por exemplo o que é uma série antes dos testes de convergência, e uma seção "antes de começar" curta em cada tópico, que o leitor pode pular.
- [ ] **Conteúdo didático mais dinâmico:** os exemplos resolvidos já revelam um passo por vez; falta pôr perguntas de previsão no meio da leitura e os exemplos com passos apagados da Etapa D.
- **Ordem pedida em 04/12:** as matérias com Foco, pela data da prova, e antes da história de CTS da Etapa H. Pelo SIGAA: Cálculo em 07/12, a atividade de CTS em 07/12, EG em 08/12, a recuperação de Química em 11/12, a reposição de Estática em 16/12 e a de Deep Learning em 17/12. Redes II não tem data registrada. CTS não tem conta, então nela o lote é só quiz.
- **Feito até agora:**
  - [x] Cálculo II (04/12): 6 simulações novas, uma por tópico (faixa ε, somas parciais, Taylor e raio, fatias das parciais, gradiente e derivada direcional, Lagrange na circunferência), com o bloco "preveja" em `src/components/sims/preveja.tsx` e as contas em `src/lib/calculo.ts`, conferidas no `npm test`. Quiz de 45 para 77 questões, de 12 a 14 por tópico, as 32 novas com nível e ao menos 2 no nível 5 por tópico. Exercícios de 41 para 64, de 10 a 11 por tópico, níveis 3 a 5, cada um recalculado por conta direta no `check-content.ts`. O validador cobra a meta nas matérias da lista `etapaG`.
  - [x] Cálculo (07/12): as 45 questões antigas ganharam nível, o quiz foi a 15 por tópico em ordem de nível e o validador cobra os 5 níveis; 6 simulações novas e nenhuma com palpite na frente.
  - [x] CTS II (07/12): 7 simulações com gráfico e quiz de 23 para 45, os 5 níveis em todo tópico. Sem exercícios, por ser argumentativa.
  - [ ] Expressão Gráfica
  - [ ] Química Geral
  - [ ] Estática
  - [ ] Deep Learning
  - [ ] Redes II
- **Saída por matéria:** todos os tópicos com os 5 níveis, a meta de questões e exercícios e ao menos uma simulação; `npm test`, `typecheck`, `build` e E2E de rotas verdes.

### Etapa H — "Como isso surgiu": história, alegorias e slides (pedido de 04/12)

Em cada tópico, na aba Ler, entre "Antes de ler: preveja" e o mapa mental, uma seção em slides dentro da própria página, sem modo novo de visualização: primeiro a linha do tempo, um marco por slide, com data, pessoas e o que mudou; depois 2 ou mais alegorias, cada uma com "onde a comparação falha". No modo livro, a seção vira a página `historia` do tópico.

- Campo `historia` em `Topic` (`src/content/types.ts`), componente `src/components/topic/historia.tsx`. O `npm test` exige 4 a 8 marcos e 2+ alegorias completas nas matérias da lista `comHistoria` em `check-content.ts`; acrescente a matéria lá quando terminar.
- Regra: todo fato e toda data conferidos numa obra das referências da matéria; nada de memória. Se a fonte não confirma, sai do texto. Alegoria é texto próprio e sempre diz onde deixa de valer.
- Ordem pedida pelo Davi: Cálculo e CTS primeiro, depois Estática e Química; as demais em seguida.

- [x] Cálculo II, 6 tópicos (04/12): fatos conferidos no MacTutor, da Univ. de St Andrews, e na Wikipédia em inglês, as duas nas referências. Cortados por falta de confirmação: a data do método dos multiplicadores, a lenda do couro de boi de Dido, a data do operador de Hamilton.
- [ ] CTS II
- [ ] Estática
- [ ] Química Geral
- [ ] Deep Learning
- [ ] Expressão Gráfica
- [ ] Redes II

### Etapa E2 — fórmulas no texto corrido
- [ ] Passar para `$...$` a notação matemática que ainda está em ASCII/Unicode no meio do texto, como `I_x`, `x_C`, `ΣF = 0` e `σ′(z)`. São cerca de 440 trechos com sublinhado. Os que mais têm: Estática/produto de inércia (130), exercises.ts (60) e os centroides (83). Nem todo sublinhado é fórmula: `LOCAL_PREF` e `AS_PATH` do BGP são nomes e ficam como `código`. Fazer arquivo por arquivo, olhando a página depois, e não por substituição automática.

### Etapa F — organização, semestres anteriores e biblioteca Lua
Ordem prevista: navegação primeiro, porque com 7 matérias a home já ficou longa, e os semestres anteriores multiplicam isso.

**Regra da etapa: nada fica salvo.** O site é estático em produção (GitHub Pages), sem servidor nem conta. A seleção de assuntos, o código editado no playground, o desenho do Rascunho e o tempo de leitura já cumprido duram só enquanto a página está aberta. Recarregou, voltou ao estado inicial.

> Ponto a confirmar: o progresso e a revisão espaçada que já existem usam o `localStorage`, que fica no navegador e funciona no Pages. A regra acima vale para as funções novas. Se a ideia for tirar o `localStorage` também do que já existe, isso é uma decisão à parte, porque a revisão espaçada depende dele.

#### F.1 Home organizada por matéria (feito em 04/12)
- [x] Um cartão por matéria (`subject-card.tsx`): nome, cor, número de tópicos, unidades, questões e exercícios, barra de tópicos dominados e "Continuar" no último tópico aberto. A "próxima prova" virou a **unidade em foco**, porque o site é público e não mostra datas de prova (seção 10). O progresso vem do mesmo `localStorage` de antes: nada novo é salvo.
- [x] Os tópicos saíram da home e ficam só na página da matéria. A revisão do dia continua no topo; no PC ela fica ao lado do texto de abertura.

#### F.2 Escolher os assuntos dentro da matéria
- [x] Unidades do SIGAA na matéria (`Subject.units`, com os slugs de cada unidade, foco e lacunas). Ficou na matéria, e não um campo `unit` no `Topic`, para não mexer em 34 arquivos de tópico.
- [x] Na página da matéria, os assuntos agrupados por unidade.
- [x] **Revisão com recorte (04/12):** na página Revisão, filtro de matérias × unidades. Todas com todas é a revisão geral; uma matéria com algumas unidades revisa dentro dela; todas as matérias com a Unidade 3 junta a unidade 3 de cada uma. Três modos: revisão geral, que sorteia 20 do recorte, vistas ou não; só as que vencem hoje; só novas. No fim, a lista dos tópicos das questões erradas. A página da matéria tem atalhos "Revisar a matéria toda" e "Revisar a unidade", que abrem `/revisao?materia=…&unidade=…`.
- [x] A escolha não é salva: vale até recarregar a página. O link só é lido na abertura.
- [x] E2E cobrindo a seleção: contagem de Cálculo II U3 pelo link, U3 de todas as matérias, a questão sorteada vem da U3 e os atalhos da matéria.
- [ ] Exercícios na revisão: hoje só entra o quiz, porque os exercícios não estão na fila espaçada.
- [ ] Filtrar também a lista de tópicos e o mapa da matéria pela escolha.

#### F.3 Material dos semestres anteriores
- [ ] Juntar no vault, antes de tudo, as ementas, os slides e as listas do 1º e do 2º semestre (provavelmente 2025.2 e 2026.1; conferir no histórico do SIGAA). Hoje o vault só tem `ufrn/semestre 3/`, e ele continua sendo a fonte.
- [ ] Campo `semester` na matéria e seletor de semestre na home, com o atual aberto por padrão.
- [ ] Mesmo padrão de qualidade e mesmo validador. Prioridade abaixo do semestre corrente: serve para revisar pré-requisito, não para a prova da semana.

#### F.4 Biblioteca Lua `ect.*` e playground
Hoje o Lua Lab só tem problemas fechados, com teste oculto. A ideia é somar a isso um playground aberto, para montar simulações e gráficos de qualquer conteúdo do site.

- [ ] **Módulos já carregados.** O playground abre com a biblioteca inteira chamada no começo do script, como linhas normais de código, sem precisar escrever nada:

  ```lua
  local plot     = require "ect.plot"
  local quimica  = require "ect.quimica"
  local estatica = require "ect.estatica"
  -- ... um por matéria
  ```

- [ ] **Botão de esconder os imports.** Esse bloco inicial fica dobrado por padrão, com um botão para mostrar ou esconder. Escondido, ele continua rodando: só some da tela, para o código do aluno começar limpo. Mostrar serve para ver de onde vem cada nome.
- [ ] **`ect.plot`:** linhas, pontos, vetores, barras e animação quadro a quadro, usado por todas as matérias. O Lua continua no Web Worker com relógio. O `ect.plot` só gera uma lista de comandos de desenho (dados), e a página desenha essa lista num `<canvas>`. Isso mantém o código do aluno isolado e deixa os gráficos testáveis no `npm test`, sem navegador.
- [ ] **Um módulo por matéria:** `ect.quimica` (gases, estequiometria, equilíbrio, pH, Nernst), `ect.estatica` (vetores, momentos, reações de apoio, centroide, inércia), `ect.calculo` (somas parciais, Taylor), `ect.redes` (grafos, Dijkstra, Bellman-Ford), `ect.dl` (neurônio, ativação, backprop pequeno) e `ect.eg` (projeções, vistas). Cresce junto com os tópicos. Escrito em Lua puro e legível, porque ler o código da biblioteca também é estudo. O `npm test` confere as funções contra os motores de `src/lib/`. Os projetos `deeplearniglua` e `allua` podem servir de base para o `ect.dl`.
- [ ] **Exemplos prontos por tópico.** Um script de partida que já roda e já desenha alguma coisa, aberto pela página do tópico. Exemplo, em gases ideais:

  ```lua
  local pts = {}
  for V = 1, 20 do
    pts[#pts + 1] = { V, quimica.pressao{ n = 1, T = 300, V = V } }
  end
  plot.linha(pts, { x = "V (L)", y = "P (atm)" })
  ```

  O aluno muda `T = 300` para `T = 600`, roda de novo e vê a curva subir. A ideia é partir de algo funcionando, e não de uma tela em branco. Candidatos: titulação (pH × volume), viga biapoiada com diagrama de esforços, soma parcial de uma série contra a função, Dijkstra passo a passo e a fronteira de decisão do perceptron. Como nada é salvo, recarregar volta o script ao original.
- Em aberto: se o bloco de imports inclui todas as matérias ou só a do tópico que abriu o playground, e o limite de pontos e quadros por gráfico no celular.

## 8. Critério de aceite do MVP

- [x] 2 matérias com trilha completa (e mais 5 com o lote 1), quizzes, exercícios, simulações, mapas e Lua Lab.
- [x] Funciona em viewport de celular sem rolagem horizontal da página.
- [x] Build de produção, validador de conteúdo e E2E verdes.
- [ ] Revisão humana do conteúdo contra as ementas.
- [x] Deploy público: https://pessoa736.github.io/estudos-ect/ responde 200 (curl no celular, 02/12). Não conferi num navegador do aparelho, e a Unidade 3 de Química ainda não foi para o repositório.

## 9. Matérias novas — plano por matéria (Cálculo II, Redes II, CTS II, Deep Learning, Expressão Gráfica)

Entraram no site em 02/12/2026. A lista de tópicos de cada matéria sai do **cronograma do SIGAA** sincronizado no vault em 22–25/11, e não de um programa genérico. A ordem é a das aulas. O lote 1 foi escolhido pela proximidade das provas, e não pela ordem do curso.

**Como a matéria entra no site.** O `registry.ts` lista as 7 matérias do semestre e publica só as que têm pelo menos um tópico. A que estiver vazia aparece em "Em breve" na home, sem lista fixa para manter. Cada matéria tem a própria pasta (`src/content/<id>/`), com `index.ts`, um arquivo por tópico e `exercicios.ts`, que o `exercises.ts` junta. Cores: `calc`, `net`, `cts`, `dl` e `eg` no `globals.css`.

**Piso das matérias novas**, cobrado pelo `npm test`: quiz ≥ 6, pelo menos 1 exemplo resolvido, mcq com 4 alternativas, slug válido e exercícios em todo tópico. CTS II fica isenta de exercícios porque não tem resposta numérica. A simulação e o Lua Lab **não** são exigidos no lote 1: as abas somem quando não há conteúdo. O E2E recebe os tópicos novos por `TOPICOS_NOVOS=calculo-2/sequencias,...` e, nesses tópicos, cobra só as abas Ler, Quiz e Curiosidades.

### 9.1 Cálculo II (ECT3302)
Livro-base: Thomas, vol. 2, 11ª ed.
- Unidade 1 — geometria no espaço e funções vetoriais
  - [ ] Sistema de coordenadas 3D, vetores, produto escalar e vetorial
  - [ ] Retas e planos no espaço
  - [ ] Funções vetoriais e movimento de projéteis
  - [ ] Comprimento de arco, vetor tangente T, curvatura e normal N
  - [ ] Movimento planetário e satélites (Kepler)
- Unidade 2 — funções de várias variáveis
  - [x] `derivadas-parciais` — funções de várias variáveis, limites e continuidade, derivadas parciais, Clairaut, regra da cadeia e derivação implícita (**lote de foco**)
  - [x] `gradiente-e-plano-tangente` — derivada direcional, gradiente, plano tangente e diferenciais (**lote de foco**)
  - [x] `extremos-e-lagrange` — pontos críticos, teste da segunda derivada, extremos absolutos, Lagrange e Taylor em duas variáveis (**lote de foco**)
  - [ ] Derivadas parciais com variáveis condicionadas
- Unidade 3 — sequências e séries (**lote 1**)
  - [x] `sequencias`
  - [x] `series-e-testes` (geométrica, telescópica, n-ésimo termo, integral, comparação, razão, raiz e Leibniz)
  - [x] `series-de-potencia-e-taylor`
- Simulações candidatas: soma parcial × limite de uma série; polinômio de Taylor de grau n sobre f(x), com o resto visível; intervalo de convergência; e, para as Unidades 1 e 2, curvas paramétricas com T e N e curvas de nível com o gradiente.
- Lua Lab candidato: somar uma série até uma tolerância; teste da razão numérico; Taylor de e^x com erro.

### 9.2 Redes II (DCO3077)
- [ ] Tópico 1 — CDN (cache, PoPs, hit ratio, anycast, Open Connect)
- [ ] Tópico 2 — SSL/TLS e ACME (handshake, cadeia de certificados, desafios HTTP-01 e DNS-01)
- [ ] Tópico 3 — Proxy reverso e balanceamento de carga (L4 × L7, algoritmos, health check, GSLB)
- [ ] Tópico 4 — Fila de mensagens e publish/subscribe (AMQP, Kafka, MQTT, QoS)
- [x] `roteamento-interior` — Tópico 5: RIP, OSPF e IS-IS (**lote 1**)
- [x] `roteamento-exterior` — Tópico 6: BGP (**lote 1**)
- Simulações candidatas: Dijkstra/OSPF passo a passo num grafo editável; contagem ao infinito no RIP; escolha de rota no BGP mexendo em LOCAL_PREF e AS_PATH; hit ratio de CDN × TTL; algoritmos de balanceamento (round-robin, least-conn, hash).
- Lua Lab candidato: Dijkstra; Bellman-Ford; processo de decisão do BGP; subnetting.
- O vault também tem o projeto da disciplina (`redes 2/projeto`). Ele não entra no site.

### 9.3 CTS II (ECT3308)
- Unidade I — desenvolvimento
  - [x] `desenvolvimento` — Lisboa (1996) e Sen (cap. 1), (**lote de foco**)
  - [ ] Desenvolvimento sustentável, que bicho é esse? (Veiga & Zatz)
- Unidade II (**lote 1**)
  - [x] `tecnologia-social` — Dagnino e a tecnologia social como política pública
  - [x] `modulacao-algoritmica` — sociedades escravistas e algoritmos, racismo algorítmico, letramento científico e tecnológico
- Sem aba Exercícios. As simulações são modelos de brinquedo dos argumentos dos textos (pesos de um índice, AD, escala ótima, viés nos dados), com dados fictícios. O quiz é de argumentação, com distratores que são leituras erradas comuns: determinismo, neutralidade da técnica, "tecnologia social é tecnologia para pobre".
- Ideia de formato próprio, para depois: estudo de caso guiado, ler o caso, escolher a leitura e ver o contra-argumento.

### 9.4 Deep Learning (ECT3695)
Base: Goodfellow, Bengio & Courville e Nielsen.
- Unidade 1 — fundamentos e redes densas
  - [ ] IA e ML: histórico, pipeline de dados e pré-processamento
  - [ ] Fundamentos matemáticos (álgebra linear e cálculo para DL)
  - [x] `perceptron-e-mlp` (**lote 1**)
  - [x] `ativacao-perda-backprop` (**lote 1**)
  - [ ] Otimização e regularização (SGD, momentum, Adam, dropout, weight decay, early stopping)
  - [ ] Treino prático em PyTorch (regressão e classificação). No site, só a lógica: o código fica fora.
- Unidade 2 — visão computacional
  - [ ] Imagens digitais e convolução (tamanho de saída, stride, padding, pooling, parâmetros)
  - [ ] Arquiteturas de CNN (LeNet, AlexNet, VGG, ResNet)
  - [ ] Detecção e segmentação (IoU, NMS, mAP)
  - [ ] Autoencoders
- Unidade 3 — modelos modernos
  - [ ] Transformer (atenção, positional encoding)
  - [ ] Aprendizado por reforço (MDP, Q-learning)
  - [ ] VLMs
- Simulações candidatas: descida do gradiente em superfície 2D com taxa de aprendizado; perceptron separando pontos, e falhando no XOR; backprop passo a passo numa rede 2-2-1; convolução 2D com kernel editável; grid-world de Q-learning.
- Lua Lab candidato: forward de um MLP; uma época de backprop; convolução 2D; Q-learning tabular. Isso combina com o projeto `deeplearniglua` do vault.

### 9.5 Expressão Gráfica (ECT3414)
- Unidade 1
  - [ ] Normas: folha, legenda, linhas e escrita técnica (NBR 16752 e 16861)
  - [x] Escalas (dentro de `vistas-ortograficas`)
  - [x] `vistas-ortograficas` — 1º e 3º diedro (**lote 1**)
  - [x] `perspectivas` — isométrica e cavaleira (**lote de foco**)
- Unidade 2
  - [~] Cotagem, com casos especiais e sistemas (NBR 17068): o básico e os sistemas série × paralelo estão em `cortes-e-secoes`; os casos especiais e as tolerâncias, ainda não
  - [x] `cortes-e-secoes` (NBR 17067) (**lote 1**)
- Unidade 3 — CAD (Fusion): modelagem → folha → vista explodida. Fica **fora do escopo do site**, porque é prática no software e não cabe em quiz. No máximo, um tópico de checklist da prova a partir de "dicas para a terceira prova".
- Simulações candidatas: peça 3D simples girável com as 3 vistas geradas, alternando 1º e 3º diedro; plano de corte arrastável mostrando a vista cortada e a hachura; conversor de escala com régua.

### 9.6 Ordem de trabalho e saída
1. [x] **Lote 1** (11 tópicos, priorizados pelas provas mais próximas). Saída: `npm test`, `typecheck` e `build` verdes, e E2E de rotas com `TOPICOS_NOVOS`.
2. **Revisão humana do lote 1** contra os slides e as listas no vault, antes de seguir. Os números foram conferidos em Python na escrita, mas o texto foi escrito por IA.
3. **Simulações**: uma por matéria com conta (Cálculo, Redes, DL e EG), começando por Taylor e por Dijkstra.
4. **Lote 2**: as unidades restantes, na ordem do cronograma.
5. **Lua Lab** das matérias novas, com Dijkstra, backprop e séries.
- **Saída da Etapa B:** as 5 matérias com todos os tópicos do cronograma (menos o CAD de EG), cada matéria com conta tendo ao menos 1 simulação e 1 problema Lua.

## 10. Unidades e foco (03/12/2026)

- Cada matéria lista as unidades do SIGAA, e cada unidade pode ter um selo de foco (`alta` ou `media`) que diz onde estudar primeiro.
- **O site é público: não entram datas de prova, notas, nem menção a recuperação ou reposição.** O planejamento de provas fica no vault do autor, que é privado.
- Lote de foco: Cálculo II, Unidade 2 (não tinha nenhum tópico; agora tem 3); Expressão Gráfica, perspectivas; CTS II, Unidade I. Química e Estática já tinham todas as unidades; só ganharam a organização.
- Fora deste lote: Redes II, tópicos 1 a 4; Deep Learning, Unidades 2 e 3; Cálculo II, Unidade 1.
- [ ] Conferir a convenção da cavaleira no slide da aula 10 de EG: o site usa 30° → 2/3, 45° → 1/2, 60° → 1/3 e avisa da convenção internacional (*cavalier* 1, *cabinet* 1/2).

## 11. Grade curricular de C&T e planejador de curso (pedido de 08/12/2026)

Ferramenta, não conteúdo de estudo: não muda o escopo do site (as matérias com página continuam só as do semestre do autor). Página `/grade`, toda no navegador, sem backend, nada enviado para fora. Link Grade no topo; no celular o botão Livro virou só o ícone (com `aria-label`) para o topo caber numa linha em 412 px.

- [x] **Dados das duas estruturas** do C&T diurno no SIGAA público, estrutura 03 (vigor 2024.1): **generalista** (23 obrigatórias, 1080 h; 333 optativas; mínimo de 1200 h de optativas) e **ênfase em Tecnologia de Computação** (35 obrigatórias, 1884 h; 318 optativas; mínimo de 396 h). 357 componentes com pré-requisitos, correquisitos, equivalências e ementa, em expressões E/OU como o SIGAA escreve. `scripts/grade/raspar-sigaa.py` (um pedido por vez, ~400 no total; força IPv4 porque a rede do celular anuncia IPv6 sem rotear) e `scripts/grade/gerar.py` geram `src/content/grade/dados.ts` (66 KB) e `ementas.ts` (186 KB, carregado só quando abre uma matéria). Data da consulta e link da fonte aparecem na página.
- [x] **Erro do próprio SIGAA:** ECT3651 (Fundamentos de Termodinâmica na Atmosfera) tem os pré-requisitos cadastrados como "ECT3621 ECT3626", sem E nem OU. Fica como E, a leitura mais exigente, numa tabela `CORRECOES` do gerador, e a página mostra um aviso nessa matéria.
- [x] **Validador** (`npm test`): códigos únicos e com detalhe, obrigatórias + optativas mínimas + complementares = 2400 h nas duas estruturas, toda expressão lida, sem ciclo de pré-requisito, nenhuma obrigatória depende de outra de semestre ideal igual ou posterior. Correquisito mútuo (Engenharia de Software ↔ Banco de Dados) é aceito, não é ciclo.
- [x] **Matérias:** obrigatórias por semestre ideal e optativas com busca (sem acento) e filtro "só as marcadas"; tocar abre pré-requisitos, correquisitos, o que libera, equivalências e ementa.
- [x] **Árvore:** SVG próprio, coluna = maior cadeia de pré-requisitos, ordem por baricentro (`posicoes` em `src/lib/grade.ts`), seta cheia = pré, tracejada = correquisito. Mostra obrigatórias + optativas marcadas + os requisitos delas (ou todas as optativas com requisito, numa caixa). Tocar acende o que vem antes e o que vem depois. Paga em verde, "já posso pagar" com contorno grosso, optativa que quero em ocre. Rola de lado dentro da caixa, a página não.
- [x] **Plano:** três passos (obrigatórias já pagas, optativas pagas ou que quero, meta de semestres e teto de horas); o resultado só aparece depois de Montar plano e se refaz sozinho. Optativa que depende de outra optativa puxa o pré-requisito (com o motivo escrito); horas de optativa que faltam viram "optativa a escolher" de 60 h; matéria que depende de código fora da grade fica fora e é listada. Escalonamento guloso com prioridade pelo caminho crítico e carga repartida por igual até a meta. Meta impossível: diz o mínimo e o porquê (a cadeia de pré-requisitos ou as horas ÷ teto) e mostra o plano mais curto. `conferirPlano` no `npm test`: plano do zero fecha no prazo padrão nas duas estruturas, meta de 1 semestre é recusada, um caso à mão (cadeia de 3, correquisito, OU com código de fora) e 120 sorteios por estrutura sem nenhuma violação. Uma mutação plantada (ignorar pré-requisito) foi pega na hora.
- [x] **Índices:** MC, FECH, FEPL e IEA pelo Anexo II da Resolução nº 016/2023-CONSEPE (em vigor desde 2024.1; fórmulas lidas na edição de 2024 do regulamento, porque no Boletim de Serviço elas saíram sem as imagens). Os limites de 0,3 e 1,1 eram da 171/2013, revogada, e não entram. MCN e IEAN ficam de fora (dependem de média e desvio dos concluintes, que não são públicos). A MC foi conferida contra um histórico real do SIGAA, só localmente: bateu nas 4 casas. No repositório, o teste usa um caso sintético.
- [x] **Progresso:** as marcas, a meta, o teto e as linhas dos índices ficam em `caderno:grade:v1` e vão no arquivo de `/progresso` (campo `grade`, opcional; arquivo antigo continua valendo). Juntar soma as marcas e "paguei" ganha de "quero"; marca ou linha estranha é descartada sozinha.
- [x] **E2E** (`ONLY=grade npm run e2e`, 29 checagens, toque real em 412 px): abas, fonte e data, contagem de obrigatórias nas duas estruturas, detalhe com ementa, marcar e trocar de estrutura, árvore (colunas, cores, destaque ao tocar, todo requisito presente), plano igual ao motor em node e sem violação, resumo de matérias e horas por semestre, meta impossível com o mínimo, índices iguais ao motor nas 4 casas, média inválida avisada, contagem no `/progresso`, cabeçalho numa linha, sem rolagem lateral em nenhuma aba e zero erro de runtime.
- [x] Turno noturno e as outras ênfases: feito em 15/12/2026 (ver seção 15).
- [ ] Oferta de turmas e horários do semestre: o plano não sabe o que vai abrir nem se dá choque de horário.
- [ ] Optativa "a escolher" assume blocos de 60 h; optativas de 30, 45 ou 90 h mudam a conta de matérias por semestre.
- [ ] Equivalências: hoje marcar uma matéria de currículo antigo não conta para a nova; seria preciso ler a coluna de equivalências.
- [ ] Atualizar os dados a cada semestre (a estrutura pode mudar): rodar o raspador e o gerador e conferir o `npm test`.
- **Privacidade:** histórico e notas ficam só no navegador; nada do histórico real do autor entra no repositório.

### 11.1 Árvore com física, "estou cursando" e índices pelo PDF do histórico (pedido de 08/12/2026, manhã)

- [x] ~~**Árvore com física (grafo de forças)**~~ — **desfeita a pedido do autor (08/12, noite):** ele preferiu a árvore em colunas. O código (`src/lib/forca.ts` e a versão de `arvore.tsx` com física) não foi apagado: está guardado em `git stash` com a mensagem "arvore com fisica (rejeitada…)" e não entrou em nenhum commit. A árvore em colunas continua como na seção 11, agora com a cor de "estou pagando".
- [x] **Marca "Pagando" (estou cursando)**, além de "Paguei" e "Quero", em toda matéria (obrigatória e optativa). Na árvore em colunas tem cor própria (azul) e o rótulo acessível diz "estou pagando". No plano, por padrão conta como pago a partir do próximo semestre (o semestre 1 do plano é o próximo); a caixa "Contar o que estou pagando…" desligada planeja como se fosse reprovar: a obrigatória volta e a optativa entra como "quero". Nos índices não entra (ainda não tem média). Vai no arquivo de `/progresso` (`contarCursando`, e arquivo sem o campo conta por padrão); ao juntar, vale paguei > pagando > quero.
- [x] **PDF do histórico do SIGAA**, num canto da página `/grade` (no celular, logo abaixo do título; no computador, no canto direito, ao lado do título e da escolha de estrutura). O arquivo é lido no próprio navegador por um leitor de PDF próprio, sem biblioteca (`src/lib/pdf-texto.ts`: fluxos FlateDecode com `DecompressionStream`, texto posicionado em WinAnsi) e interpretado por `src/lib/historico.ts`. Ao escolher o PDF, sem botão extra: aprovada, dispensa e aproveitamento viram **Paguei**; matrícula em aberto vira **Pagando**; matéria que no histórico só tem reprovação, trancamento ou cancelamento perde Paguei/Pagando (Quero fica); marcas de matérias que não estão no histórico ficam como estavam; código fora da estrutura (eletiva, currículo antigo) é listado e não vira marca. As linhas da calculadora são trocadas pelas do histórico (com o período de cada uma, editáveis), P = períodos fechados, e o resumo mostra a MC do cabeçalho do histórico ao lado da calculada. **Desfazer** devolve marcas, linhas e P de antes. Arquivo que não é PDF ou PDF com senha dá erro claro e não mexe em nada. O histórico só traz MC e MCN no cabeçalho, então só a MC tem conferência oficial.
- **Verificado:** `npm test` lê um PDF sintético no formato do SIGAA, montado em `scripts/grade/historico-sintetico.ts` (duas páginas, `/Length` indireto, acentos em octal, ENADE sem código, reprovação seguida de aprovação, trancamento, dispensa, optativa, eletiva de fora e matrícula em aberto), e confere linha a linha, P, cabeçalho, marcas, linhas dos índices, MC (2467,5/330 = 7,4773, conferido em Python), FECH e FEPL, siglas e a recusa de arquivo que não é PDF ou tem senha; uma mutação plantada (coluna de CH deslocada) foi pega. O E2E (`ONLY=grade npm run e2e`) passou de 29 para **44 checagens**, todas ok com toque real em 412 px: canto do PDF antes das abas, marcas e linhas iguais às do motor em node lendo o mesmo PDF, resumo, Pagando pressionado, cor na árvore, plano igual ao motor contando e sem contar Pagando, índices (8 linhas, P = 2, MC 7,4773), Desfazer, arquivo inválido, sem rolagem lateral e zero erro de runtime. Também conferido **só localmente, sem nada no repositório**, com o histórico real do autor: 23 matérias lidas, nenhuma sigla desconhecida, MC calculada igual à do cabeçalho (diferença de 0,000009) em node e no navegador (Chromium, `DecompressionStream`), com as mesmas marcas e linhas nos dois; e o canto em tela de 1366 px.
- [ ] Equivalências: matéria de currículo antigo no histórico ainda não marca a equivalente da estrutura atual (aparece em "não estão nesta estrutura").
- [x] ~~O histórico não diz a ênfase~~: diz, ver 11.2.
- [ ] Testado com históricos do SIGAA de set. a out. de 2026 de um único aluno. Se o SIGAA mudar o layout (colunas fora de x≈370), o leitor precisa de ajuste; o resumo avisa de situação desconhecida, mas não de coluna trocada.

### 11.2 Ritmos do plano, vagas de optativa, ênfase pelo histórico, abas e Lua (pedido de 08/12/2026, noite)

- [x] **Ênfase pelo histórico.** O histórico do SIGAA tem o campo **"Ênfase:"** (no do autor, generalista, vem "-") e, no fim, **"Componentes Curriculares Obrigatórios Pendentes"** (código em x≈52; o ENADE CONCLUINTE entra na contagem do título, mas não tem código). Um colega da ênfase contou que o histórico dele lista as obrigatórias da ênfase, o que bate com isso. `estruturaDoHistorico` usa as duas pistas: o campo (\"-\" = generalista; senão, o nome da ênfase dentro da matriz) e as pendentes que só são obrigatórias numa estrutura. Se as duas discordam, não decide e diz por quê; ênfase que o site não tem (Mecatrônica etc.) também não. Ao escolher o PDF, a página **troca para a estrutura do histórico** e o resumo diz qual e como soube; Desfazer volta a estrutura também.
  - Conferido no histórico real do autor (só local): campo "-", 11 pendentes (ECT3206, ECT3301 e ECT3307 só são obrigatórias na generalista) → generalista pelas duas pistas.
  - [ ] **Falta um histórico real da ênfase** para conferir o texto exato do campo "Ênfase:" (o teste usa "TECNOLOGIA DE COMPUTAÇÃO", tirado do nome da matriz no SIGAA). Se vier diferente, só a pista das pendentes decide, e ela basta.
- [x] **Ritmos do plano** (passo 3, no lugar da "Meta de tempo"): Humanamente impossível (só o teto de horas do SIGAA, 480 h), Sem vida (7 a 9 matérias por semestre), Adequado (5 a 7, o padrão de quem começa), Trabalho ou faço estágio (4 a 6), Viver pra sempre na ECT (até 4) e Personalizado (a meta de semestres e o teto de horas de antes; quem já tinha grade salva abre nele). O motor ganhou teto de matérias por semestre (`maxMaterias`; vaga de optativa conta como uma); o perfil usa o máximo da faixa, termina o mais cedo possível com ele e reparte por igual (`entradaDoPerfil`). O resumo diz semestres, matérias e horas por semestre e **em que período do curso a pessoa termina** (P fechados + o atual, se está pagando algo + o plano), avisando quando passa do prazo padrão (6) ou do máximo (9). Vai no arquivo de `/progresso` (`perfil`; arquivo antigo abre no Personalizado).
  - Do zero, generalista: 5, 6, 7, 8 e 11 semestres (impossível → eterno), com 8–10, 7–8, 6–7, 5–6 e 3–4 matérias por semestre; o eterno passa do prazo máximo, e a página avisa.
- [x] **Vagas de optativa com "Escolher".** As horas de optativa que nenhuma optativa marcada cobre continuam virando vagas de 60 h (sem elas o plano diria que termina antes do que dá), mas cada vaga tem **Escolher**: abre ali mesmo uma busca e uma lista de optativas sem pré-requisito pendente; a escolhida vira **Quero** e entra no plano no lugar da vaga. As optativas marcadas como Quero já ocupavam o lugar das vagas, hora por hora; na generalista são 1200 h de optativa (umas 20 matérias), por isso sobravam tantas vagas.
- [x] **Abas desalinhadas** (Matérias | Árvore | Plano | Índices, e as abas dos tópicos): o `h-11` passado à barra perdia para o `group-data-[orientation=horizontal]/tabs:h-9` do componente (o merge de classes não troca classe com prefixo de variante), então a barra ficava com 36 px e as abas da grade (h-9 + 3 px de padding) passavam 3 px da borda de baixo; nos tópicos, encostavam nas bordas. Corrigido no próprio `ui/tabs.tsx` (altura padrão sem prefixo). Medido no navegador: barra de 44 px, 4 px de folga em cima e embaixo nas duas.
- [x] **"Lua 0/1" fora dos cartões de tópico.** Lua é opcional: o indicador saiu, e o \"dominado\" (cartão do tópico e barra da matéria na home) agora é só quiz ≥ 80%; antes exigia todos os problemas em Lua resolvidos. A aba Lua e o playground continuam iguais. METODOLOGIA atualizada.
- **Verificado:** `npm test` ganhou os perfis (as duas estruturas, do zero e com metade feita: conferidor sem violação, teto de matérias respeitado, plano no próprio mínimo, perfil mais leve nunca termina antes), teto de matérias em um terço dos 120 sorteios por estrutura, teto de 1 matéria num caso à mão, o conferidor acusando semestre estourado, perfil no arquivo de progresso, e sete casos de estrutura pelo histórico (sem ênfase, generalista pelas duas pistas, ênfase pelas duas, só pendentes, pistas que discordam, ênfase que o site não tem, nenhuma pista). Mutação: tirar o teto de matérias do motor quebra os sorteios e todos os perfis. E2E da grade: **60 checagens**, todas ok (abas alinhadas na grade e no tópico, perfil inicial Adequado, os cinco perfis iguais ao motor e no teto, período de término com o prazo máximo, Escolher numa vaga, PDF da ênfase trocando a estrutura e Desfazer voltando, sem "Lua x/y" na matéria, zero erro de runtime).
- [x] **Termos e README.** `/termos` passa a listar o que a Grade guarda no navegador, que são as marcas Paguei, Pagando e Quero, o ritmo do plano e as notas da calculadora, e diz que o PDF do histórico é lido no próprio navegador, não é enviado nem guardado; data dos termos 8/12/2026. O README descreve os ritmos, o Escolher das vagas e a estrutura pelo histórico. Checagem nova no E2E de rotas.
- **E2E completo**, `npm run e2e` com todas as seções em 08/12 à noite: **664/667**, zero erro de runtime. As 3 falhas não vêm desta seção: rodando o mesmo teste contra um build da `master`, num worktree à parte, as mesmas 3 falham. São elas: rótulo "ρ calculada" da sim célula e "x / C₀ (aprox.)" da sim pH quebrando em duas linhas em 412 px, e o exercício de ΔG° de `quimica/eletroquimica-2`, em que o teste digita no campo 3 e não abre a resolução. Ficam para uma correção à parte.

## 12. IRA, optativas sugeridas, ritmos que diferem e livro com folha fixa (pedido de 09/12/2026)

- [x] **IRA nos índices.** Fonte conferida no documento oficial: Resolução nº 227/2009-CONSEPE, art. 115 e Anexo III, no PDF do CONSEPE. `IRA = Σ(nᵢ·cᵢ)/Σcᵢ` nas matérias concluídas com aprovação **ou reprovação**, por nota ou por falta, com média numérica; trancadas e canceladas ficam de fora. O regulamento vigente, 016/2023 na edição de 2024, não tem IRA no art. 126 nem no Anexo II; a 171/2013 o tirou a partir de 2014.1. A apresentação oficial do SIGAA diz que ele continua calculado só para manter a série histórica. Por isso o cartão vem tracejado e com um aviso: não aparece no histórico nem serve para a matrícula, mas outras universidades com SIGAA e editais de estágio ainda pedem. Teste à mão: MC só nas aprovadas, IRA com a reprovada de 3,2 → 6,3625; só reprovação, MC vazia e IRA = 2. No histórico sintético, 2707,5/390, conferido em Python. Mutação: tirar a reprovada do IRA quebra três checagens.
- [x] **Optativas sugeridas.** As vagas do plano viram optativas escolhidas pelo site, com o motivo escrito em cada uma e um botão Trocar com as próximas melhores e busca. Critério, do mais forte ao mais fraco: continuar uma optativa ou eletiva da pessoa pelo pré-requisito, mesmo departamento das que ela escolheu com peso da nota, obrigatória na outra estrutura do curso, liberar outras optativas, carga da vaga. Retorno decrescente por departamento e por matéria-fonte, e continuar uma sugestão vale metade, para o plano não ficar todo num lugar. Só entra o que já pode ser cursado naquele semestre, cabendo no teto de horas e cobrindo o que a vaga cobria. Ficam de fora: partes de matéria, códigos com ponto, e equivalentes ao que já foi pago ou está no plano, pelas colunas de equivalência do SIGAA. Contexto: as médias das linhas dos índices, que vêm do PDF do histórico ou da digitação, e as obrigatórias da outra estrutura. Sem dados da pessoa, o que domina é a ênfase.
- [x] **Ritmos que diferem.** Antes cada perfil usava o máximo da faixa como teto e repartia no menor número de semestres possível; como as faixas se sobrepõem, Adequado e Trabalho davam o mesmo plano, e Impossível e Sem vida também. Reproduzido em node com o histórico do autor. Agora o Impossível enche cada semestre até o teto, na ordem, e os outros repartem por igual com o teto da faixa, cada um terminando pelo menos um semestre depois do anterior enquanto a média N/S continua dentro da própria faixa. Se não cabe, os dois empatam de verdade e a página diz com qual e por quê, por exemplo que 24 matérias em 4 semestres dariam 6 por semestre, abaixo do mínimo 7 do Sem vida. Cada botão mostra em quantos semestres aquele ritmo termina.
- [x] **Livro com folha de tamanho fixo.** A folha sai do formato escolhido e do espaço livre na tela, e não muda de uma página para outra: em 412 px de celular, 388×548, que é A4 em pé; no PC, o maior A4 que cabe. A página que não cabe continua na folha seguinte, em colunas da altura da folha, como num livro; simulação e mapa mental rolam dentro da folha para não separar o gráfico dos controles. A seta e o arrasto viram folha a folha; voltar abre a última folha da página anterior. Animação de virada na lombada, com a folha antiga girando na ida e a nova girando na volta, e respeito a prefers-reduced-motion. Menu discreto, um ícone pequeno no alto à direita, com cinco formatos: A4 em pé, livro 2 por 3, quadrada, A4 deitada e tela inteira. O formato não fica salvo, como no resto das escolhas de leitura.
- [x] **Dois defeitos achados olhando as capturas:** a conta do passo entre folhas ignorava a borda da folha, e 2 px a mais por folha cortavam a primeira letra de cada linha da segunda folha em diante; passo agora é medido na caixa. E o botão flutuante do Rascunho cobria o Próxima sempre que a janela rolava de 20 a 124 px, porque a barra anda com a rolagem e o botão não; isso já acontecia no leitor antigo. No livro, o Rascunho agora é um ícone dentro da própria barra, que abre o quadro pelo evento `rascunho:abrir`, e o botão flutuante some. Virar a página volta a janela ao topo, como o leitor antigo fazia. Arrastar uma fórmula larga ou um bloco de código para o lado rola a caixa dele em vez de virar a página.
- **Verificado:** `npm test` e typecheck verdes. O motor ganhou: perfis do zero, na metade e no meio do curso, com e sem sugestão, todos sem violação, cada um na meta, nenhum mais leve terminando antes, e empate só quando um semestre a mais fura o mínimo da faixa; 60 sorteios com sugestão, sem optativa obrigatória, parte de matéria, repetida ou equivalente a algo pago, e o mínimo de optativas coberto; filtro direto de equivalência com Redes I e Programação Avançada pagas. Mutações pegas: perfis no mínimo antigo, equivalência desligada e reprovada fora do IRA. E2E grade **67/67**: IRA contra conta própria, sugeridas iguais ao motor e com motivo, Trocar e Quero, perfis distintos no histórico sintético, com 4, 5, 6, 7 e 9 semestres, e um empate real na ênfase, que o motor confirma antes, com o aviso em números. E2E rotas **412/412**: o livro inteiro folheado desde a capa, 557 páginas, folha sempre 388×548, nenhum texto cortado na borda, com fórmula que rola e MathML escondido descontados, virada animada, volta para a última folha, os cinco formatos e o Rascunho na barra. O E2E agora grava `.e2e/shots/resultados.json` com todas as checagens, as que passaram também.
- [ ] A sugestão não sabe o horário nem a oferta de turmas, como o plano inteiro: pode sugerir optativa que não abre no semestre.
- [ ] Empate real entre ritmos continua possível, por exemplo na ênfase com pouca matéria faltando. A página avisa, não esconde.

## 13. Tempo de leitura salvo e botão Zerar (pedido de 09/12/2026)

- [x] **O tempo de leitura fica salvo.** Muda a escolha de 07/12, em que recarregar zerava o tempo. Os segundos contados de cada tópico vão para o progresso, no campo `leitura` de `estudos-ect:v1`, a cada 5 s de contagem, na hora em que a leitura se cumpre e ao sair da página, trocar de aba ou de app. Gravar a cada batida faria todo componente que lê o progresso renderizar por segundo. Leitura cumprida continua liberada depois de recarregar. O campo viaja no arquivo de /progresso: juntar fica com o maior tempo de cada tópico, e arquivos antigos, sem o campo, continuam válidos. "Zerar progresso", em Revisão, apaga também. Os Termos citam o dado novo.
- [x] **Botão Zerar.** Discreto, no canto do cronômetro e do aviso de leitura cumprida. Volta o tópico a 0, apaga o salvo dele e, se a leitura estava cumprida, trava Simular, Quiz e Exercícios de novo. Sem confirmação: perder alguns minutos de leitura custa pouco.
- **Verificado:** `npm test` com ida e volta do arquivo, junção pelo maior tempo e valor estranho descartado; mutação que perde o campo no arquivo pegou duas falhas. E2E: recarregar mantém o tempo, Zerar volta a 0 e continua 0 depois de recarregar, cumprida continua liberada depois de recarregar, e Zerar depois de cumprida trava de novo.

## 14. Vídeos de revisão: Estática U2 e Química U3 (pedido de 09/12/2026)

- [x] **Dois vídeos na página da matéria**, seção "Vídeo de revisão" entre o mapa e as unidades: Estática, unidade 2, 8 min 19 s, em 12 capítulos, e Química Geral, unidade 3, 10 min 4 s, em 14 capítulos. Player nativo do navegador com capa, legenda em português ligada e lista de capítulos que pula para o trecho e marca o atual. MP4 H.264 em 1280×720, 12 quadros por segundo, áudio AAC mono, com faststart; 5,7 MiB e 7,0 MiB, servidos pelo próprio GitHub Pages, sem terceiro.
- [x] **Conteúdo:** só os exemplos resolvidos e os erros comuns dos tópicos do site, com os mesmos números, recalculados em Python antes de entrar no roteiro. Estática: momento estático e centroide, cantoneira em L, placa com furo, momento de inércia, Steiner, seção T, momento polar e raio de giração, produto de inércia, eixos principais, círculo de Mohr. Química: K e Kp, Q contra K, ICE do HI e do PCl₅, Le Chatelier, pH com Ka e Kb, Nox, balanceamento em meio ácido e básico, pilha Cr/Cu, Nernst, Faraday. Nenhum material de aula.
- [x] **Como são feitos:** `scripts/videos/roteiro.py` tem as cenas, com slide em HTML e TeX e as falas; `montar.py` fotografa cada slide no Chromium com o KaTeX, encolhendo o texto até caber acima da faixa da legenda, narra cada frase com o Piper na voz faber, de licença CC0, e monta o MP4, a legenda VTT com os tempos exatos de cada frase e os capítulos. A voz recebe as letras soletradas como se falam, por exemplo "cá cê" para K c; a legenda mostra o texto do roteiro. `conferir.py` transcreve a narração com faster-whisper para achar frase mal pronunciada; o agente não consegue ouvir, então a qualidade da voz ainda precisa ser julgada por alguém.
- **Verificado:** `npm test` lê a duração direto da caixa mvhd do MP4 e confere com a do site, exige faststart, legenda sem sobreposição e dentro do vídeo, e cada capítulo começando junto de uma legenda; mutação de duração e de capítulo pegou três falhas. E2E: o MP4 carrega com a duração, a legenda entra ligada, a capa aparece, a página não estoura a largura do celular, e o capítulo 4 pula para o trecho certo e fica marcado. Quadros tirados do vídeo no início de cada capítulo mostram o slide certo.
- [ ] Os vídeos não entram no modo livro.
- [ ] A voz sintética erra a pronúncia de algumas siglas e fórmulas; a legenda tem o texto certo.
- [ ] **Árvore com física (grafo de forças):** a árvore em colunas ficou apertada. Cada matéria vira um corpo: as ligações (pré e correquisito) puxam como mola e todos os corpos se repelem quando chegam perto, então a árvore se espalha sozinha. Uma força fraca puxa cada matéria para a coluna da sua cadeia de pré-requisitos e uma restrição mantém todo pré-requisito à esquerda de quem depende dele, para a leitura continuar "das matérias iniciais para a frente". Matéria com mais requisitos fica um pouco maior. Dá para arrastar uma matéria (a física reage) e dar zoom; com `prefers-reduced-motion` a simulação roda antes e aparece parada. Motor puro em `src/lib/forca.ts`, testado no `npm test`: sem caixa sobreposta depois de assentar, pré-requisito sempre à esquerda, resultado igual com a mesma semente.
- [ ] **Marca "Estou cursando"**, além de "Paguei" e "Quero". No plano, o que está sendo cursado conta como pago a partir do próximo semestre (com opção de não contar); na árvore tem cor própria; nos índices não entra (ainda não tem nota). Entra no arquivo de `/progresso`, e ao juntar vale paguei > cursando > quero.
- [ ] **Índices pelo PDF do histórico do SIGAA:** escolher o PDF do histórico e o site lê no próprio navegador (o arquivo não sai do aparelho). Leitor de PDF próprio, sem biblioteca: o histórico do SIGAA é gerado pelo JasperReports/OpenPDF com Helvetica padrão (WinAnsi), sem fonte embutida e com texto posicionado, então basta descomprimir os fluxos (`DecompressionStream`) e juntar o texto por linha. Do histórico saem período, código, carga horária, média e situação de cada matéria (APR/APRN = aprovada; REP, REPF, REPN, REPMF, REPNF = reprovada; TRANC; CANC; MATR = cursando; DISP, aproveitamentos e ENADE ficam de fora) e o número de períodos já cursados. As linhas vão para a calculadora, que continua editável, e um botão marca na grade o que foi pago e o que está sendo cursado. O MC/IEA que o próprio histórico traz no cabeçalho aparece ao lado do calculado, para conferir. Teste no `npm test` com um PDF sintético montado no próprio teste (mesmo formato); conferência contra um histórico real só local, sem nada dele no repositório.

## 15. Árvore sem falhas com muitas matérias e todas as ênfases (pedido de 15/12/2026)

- [x] **Árvore que não falha com muitas matérias.** O SVG tinha o tamanho da árvore inteira. Com "todas as optativas com requisito" passava de milhares de pixels de altura, e o navegador do celular deixava pedaços sem desenhar. Agora o SVG tem o tamanho da caixa (65% da tela) e a árvore se move dentro dela: um dedo arrasta, dois dedos (ou a roda do mouse) dão zoom no ponto tocado, e há botões −, + e "Ver tudo". Só entram no DOM as matérias e setas que estão na vista ou a uma tela dela; durante o gesto o React não redesenha nada, só a `transform` da camada muda. A vista volta ao começo quando troca a estrutura ou o "todas as optativas"; marcar uma matéria não mexe nela. No detalhe da matéria tocada, "mostrar na árvore" centraliza nela. O e2e confere que o SVG não passa da caixa.
- [x] **Todas as estruturas ativas do C&T:** generalista diurno e noturno e as 15 ênfases (Computação Aplicada, Aeroespacial e Astronomia, Negócios Tecnológicos, Neurociências, Soluções e Tecnologias Sustentáveis, Tecnologia Ambiental, Biomédica, Materiais diurno e noturno, Mecânica, Mecatrônica, Petróleo, Telecomunicações, Energias Renováveis e Tecnologia de Computação), com os ids da lista de currículos do SIGAA no raspador. As obrigatórias foram conferidas contra o PDF da PROGRAD com as estruturas de todas as ênfases (dez/2023). O raspador agora retoma de onde parou se a rede cair. A escolha da estrutura virou uma lista (sem ênfase / com ênfase) em vez de dois botões.

## 16. Party da grade: montar o próximo semestre com os amigos (pedido de 15/12/2026)

No fim de cada semestre o SIGAA publica as turmas do semestre seguinte. A ideia é um modo em grupo, parecido com o Jam/Blend do Spotify: cada pessoa entra com o que precisa e o que quer pagar, e o site acha as turmas que dão para pagar juntos. O resultado aparece em cartões no estilo da Retrospectiva (Wrapped) do Spotify, um por vez e fáceis de compartilhar.

- [ ] **Turmas do próximo semestre:** raspar a página pública de turmas do SIGAA (código, turma, docente, horário no formato do SIGAA, como `24M12`, vagas e local) para `src/content/grade/turmas.ts`, com data da consulta. Um leitor do código de horário (dias 2 a 7, turno M/T/N, horários) vira blocos de dia e hora, testado no `npm test`. A página diz de quando são as turmas e avisa quando elas são de um semestre que já passou.
- [ ] **Perfil de cada pessoa (sem conta):** apelido, estrutura (ênfase), o que já pagou (já está nas marcas), o que precisa (obrigatórias liberadas pelo motor de requisitos), o que quer (optativas marcadas), horários em que não pode (trabalho, ônibus) e um teto de horas. O perfil vira um código curto ou um link (`/grade/party#…`, comprimido com `CompressionStream`), que a pessoa manda no grupo.
- [ ] **Juntar a party:** colar ou abrir os links dos amigos. Nada vai para servidor: o site continua estático (GitHub Pages), e cada aparelho junta os perfis que recebeu. Talvez depois haja uma sala ao vivo, se valer o custo de um servidor.
- [ ] **Motor de combinação** (`src/lib/party.ts`, puro e testado): para cada matéria com turma aberta, quem do grupo pode pagar (pré-requisito satisfeito), quem precisa (obrigatória) e quem quer (optativa). Monta grades sem choque de horário e respeitando o teto de cada pessoa. A pontuação favorece matérias pagas juntas (mais pontos quando a mesma turma serve a mais gente), obrigatórias no caminho crítico (o motor do plano já sabe quais são) e dias livres. Mostra até 3 opções por pessoa, não uma ordem. Nunca sugere o que a pessoa não pode pagar e diz por que alguém ficou de fora de uma turma ("falta Cálculo I", "choca com seu trabalho de terça").
- [ ] **Resultado em cartões:** "vocês 4 podem pagar Cálculo II juntos, turma 02, terça e quinta de manhã", "3 matérias em comum", "a semana de cada um", "quem tem a sexta livre". Uma grade semanal sobreposta com uma cor por pessoa. Os cartões viram imagem (PNG) para mandar no grupo. Com `prefers-reduced-motion`, aparecem sem animação.
- [ ] **Cuidados:** turma aberta não é vaga garantida. A matrícula é no SIGAA, e o site diz isso no resultado. O link leva só apelido e marcas, sem nome real, matrícula nem notas.
- [ ] Testes: `npm test` com o leitor de horários, o motor (sem choque, sem requisito furado, teto respeitado, resultado igual com a mesma entrada) e grupos sorteados; e2e com 3 perfis por link.

## 17. UX da grade repensada: mais confortável, menos estresse (pedido de 15/12/2026)

Hoje a grade abre como uma ferramenta, com 4 abas, muitos números e avisos. Quem abre está em geral preocupado com atraso, reprovação ou índice. A revisão segue estas regras:

- [ ] **Começar pelo que a pessoa quer saber:** uma tela inicial com três perguntas ("o que eu pago no próximo semestre?", "quanto falta para terminar?", "como está meu índice?"), cada uma levando à parte certa. As abas continuam para quem já sabe o que quer.
- [ ] **Primeira vez guiada e curta:** escolher a estrutura e marcar o que já pagou, semestre por semestre ("marcar o 1º semestre inteiro" num toque), com o progresso mostrado como caminho percorrido, não como o que falta.
- [ ] **Tom das mensagens:** nada de vermelho para o que é normal. Meta impossível vira "dá em N semestres; veja como" em vez de erro. Atraso é tratado como comum ("a maioria termina em mais de 6 semestres") quando houver dado para dizer isso. Os índices vêm com uma frase do que significam e do que muda cada um.
- [ ] **Menos coisa de uma vez:** detalhes (ementa, equivalências, correquisitos) ficam recolhidos. O plano mostra o próximo semestre em destaque e os seguintes resumidos. Na árvore, as matérias "já posso pagar" aparecem primeiro.
- [ ] **Desfazer em vez de confirmar:** toda marca e todo plano têm "desfazer" por alguns segundos, para errar não custar nada.
- [ ] **Visual calmo:** mais espaço, menos bordas, cores suaves, alvos de toque de 44 px. Modo escuro conferido. Sem animação com `prefers-reduced-motion`.
- [ ] Teste com 3 colegas (uma tarefa cada: "monte seu próximo semestre"), anotando onde travam, antes e depois. Os ajustes saem do que for observado.
