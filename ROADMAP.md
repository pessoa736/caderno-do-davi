# Roadmap — Estudos ECT

Documento vivo. Prioridade fixa: **metodologia > velocidade > aparência**. Itens com checkbox são rastreáveis; nada aqui tem prazo inventado.

## 1. Estado atual (v0.2)

Duas matérias completas. Cada tópico é uma página com abas (Ler · Simular · Quiz · Exercícios · Curiosidades · Lua), na ordem de `docs/METODOLOGIA.md`. Programar é uma sub-categoria opcional (Lua Lab), não o modelo do site.

| Matéria | Tópicos | Questões de quiz | Exercícios | Lua Lab | Simulações |
|---|---|---|---|---|---|
| Química Geral | estrutura atômica · ligações · estequiometria · gases ideais | 28 | 12 | 4 | configuração eletrônica · eletronegatividade · reagente limitante · gás ideal |
| Estática | vetores de força · equilíbrio da partícula · momento · equilíbrio de corpo rígido · centro geométrico e momento estático · centroide por integração e formas irregulares · momento de inércia de área · produto de inércia e eixos principais | 56 | 24 | 8 | soma de vetores · equilíbrio de cabos · momento de força · viga biapoiada · centroide composto · faixas (forma irregular ou dada por função) · perfil I · círculo de Mohr |

Infra: Next.js 16 (App Router, SSG) · TS · Tailwind v4 · shadcn/ui · Lua 5.3 via fengari num Web Worker · API de correção · repetição espaçada local · mapas mentais SVG · E2E versionado (`npm run e2e`).

O banco da API tem 21 problemas; 12 têm versão Lua e aparecem na interface, os outros 9 só existem em JavaScript (a API os serve, a interface não).

## 2. Verificado (execução real, 02/12/2026)

- [x] `npm test` — 2 matérias, 12 tópicos, 84 questões, 36 exercícios, 21 problemas; `solution` == `reference` em todos os testes. Os 12 problemas Lua, montados a partir dos blocos, passam em todos os casos no fengari (node), e cada um dos 28 distratores, no lugar do bloco correspondente, quebra algum teste (distrator sem bloco correspondente vira erro do validador). Exercícios: ids únicos, resposta finita, tolerância > 0, resolução não vazia, todo tópico tem exercícios.
- [x] `npm run typecheck` sem erros.
- [x] `npm run build` (webpack, Termux) — 33 páginas estáticas + 3 rotas de API.
- [x] API (servidor de produção local): lista os 21 problemas; `GET` não vaza `reference` nem o esperado dos testes ocultos nem a solução; resposta errada → 0/N sem solução nos 21; id inexistente → 404; corpo inválido ou número de resultados errado → 400.
- [x] `npm run e2e` — **224/224 checagens**, Chromium headless em 412×892 com toque real (`Input.dispatchTouchEvent`), zero erro de runtime incluindo erros de Web Worker:
  - 18 rotas: sem exceção, sem rolagem horizontal (medida contra os 412 px emulados: em emulação mobile o `innerWidth` cresce junto com o conteúdo, então comparar com ele nunca dispara);
  - 12 tópicos: as 6 abas aparecem, nenhuma das 6 tem rolagem horizontal e a simulação renderiza;
  - exercícios: resposta certa abre a resolução; errada dá feedback sem entregar o resultado;
  - Lua Lab: os 12 problemas montados tocando nos blocos chegam a N/N nos testes ocultos e só então mostram a solução de referência; bloco certo + armadilha no fim não passa; no editor, laço infinito vira "Tempo esgotado" em menos de 7 s, erro de sintaxe mostra a mensagem do Lua, código válido roda;
  - simulações de seção plana (centroide composto, faixas, perfil I, círculo de Mohr): leituras conferidas contra cálculo independente em Python (x_C = 19,3 cm na placa furada; erro de área +3,13 % com 4 faixas e +0,78 % com 8; Ī_x = 449,3 cm⁴; I_máx = 492 cm⁴ a 45°), controles acionados pelo teclado no thumb do slider, e nenhum valor do quadro de leituras quebra em duas linhas.
- [x] Processos: o E2E sobe 1 servidor + 1 Chromium (cerca de 8 processos) e termina sem sobra. Pico total de 25 a 27 processos nas rodadas de hoje (o limite do Android é 32; não rode outros comandos em paralelo).
- [x] Segundo achado do navegador: a navegação anterior/próximo do rodapé do tópico usava botões que não quebram linha (`shrink-0`) e, com o título "Centroide por integração e formas irregulares", a página chegava a 545 px num viewport de 412. Virou links em grade de 2 colunas que quebram linha. O teste de rolagem horizontal antigo não via isso (ver acima).
- [x] Bug pego só pelo navegador: o Lua Lab estava morto no build (o worker quebrava ao carregar o fengari, e o `npm test` não vê isso porque roda no node). Corrigido com stub de módulos de node (`src/lib/node-stub.cjs` + regra no `next.config.ts`) e handshake `ready` do worker.

## 3. Implementado mas não verificado

- [ ] Toque com dedo no aparelho (o E2E usa eventos de toque do CDP em emulação mobile, não o dedo) — inclui os sliders das simulações.
- [ ] Lua Lab fora do Chromium (Firefox/Safari mobile).
- [ ] Tema claro/escuro visualmente em todas as simulações.
- [ ] Revisão espaçada ao longo de dias reais (lógica revisada, não exercitada com o relógio).
- [ ] Acessibilidade: leitor de tela, foco por teclado nas simulações, contraste.
- [ ] Desempenho medido (Lighthouse/Web Vitals) — a arquitetura favorece (SSG + simulação em chunk separado), mas não há número.

## 4. Riscos e pontos de atenção

- **Conteúdo escrito com IA**: números foram recalculados (exercícios e quiz conferidos em Python na escrita), mas precisa de revisão humana contra as ementas da ECT/UFRN e as listas dos professores. Curiosidades a conferir: ponte Rio–Niterói (classificação do vão), foto da ponte Forth com Kaichi Watanabe (1887), desafio da catenária (1690/1691), fração de N proteico vindo do Haber–Bosch (estimativa de Smil). Nos tópicos de centroide e inércia, as curiosidades com nome ou data (Arquimedes, Fosbury, Gömböc, Kepler e a regra de Simpson, tábua babilônica de Ossendrijver, Mohr 1882, Euler e Chandler, Galileu, raio metacêntrico, centro de gravidade a 55–57 % da altura) foram conferidas na Wikipédia em inglês e no artigo da Science; ficam sem fonte: o balanceamento de roda (contrapesos nos dois lados do aro), o centro de gravidade mais alto em criança pequena (só slides de cinesiologia) e o segmento de parábola de Arquimedes (Livro II).
- O fengari no navegador depende de um stub dos módulos de node (`src/lib/node-stub.cjs`, regra do `next.config.ts`). Atualizar Next ou fengari pode quebrar o worker sem o `npm test` perceber; o `npm run e2e` pega.
- Questões numéricas com sinal (convenção de momento/força) exigem sinal correto; o placeholder avisa, mas pode frustrar.
- Progresso só no `localStorage`: trocar de navegador/celular perde tudo.
- Notas dos testes ocultos aparecem quando o caso falha (servem de dica — decisão consciente).
- A API ainda devolve `starter` em JavaScript e guarda 9 problemas sem versão Lua (lixo de uma fase anterior).

## 5. Lacunas de engenharia

- [x] E2E versionado no repo (`scripts/e2e/`, `npm run e2e`), com limpeza garantida e recusa a rodar contra build velho ou porta ocupada.
- [x] `"type": "module"` no package.json.
- [x] Validar a estrutura de `src/content/exercises.ts` no `npm test` (ids únicos, resposta finita, tolerância > 0, resolução não vazia, todo tópico com exercícios). A conferência numérica das 36 respostas foi feita em Python na escrita e não está no repo.
- [ ] CI (GitHub Actions): `npm test`, typecheck, build.
- [ ] Deploy (Vercel — API exige runtime Node; GH Pages não serve).
- [ ] Rate limit simples na rota `submit` se for público.

## 6. UX/UI — pendências (adiadas de propósito, conteúdo vem antes)

- [ ] Barra de abas do tópico: 6 abas passam dos 412 px e a última (Lua) some no scroll horizontal. Testar só ícone nas inativas, grade 3×2 ou degradê nas bordas.
- [ ] Home: o texto da trilha ainda cita "programar" como etapa; reescrever como etapa opcional (Lua).
- [ ] Mapa mental no primeiro viewport do celular corta nós à direita: ajustar zoom/ajuste à largura.
- [ ] Lua Lab: avaliar se a barra fixa (Testar/Enviar/Dica) atrapalha a leitura dos blocos em telas pequenas (ela sobrepõe o conteúdo enquanto rola).
- [ ] Rota `/playground` e item "Lua" do menu: renomear a rota para `/lua`.
- [ ] Favicon (hoje `/favicon.ico` dá 404).
- [ ] Passar a skill `ui-ux-pro-max` (arquivada no Hermes, aguardando o Davi decidir reativar) em todas as telas.

## 7. Próximas etapas

### Etapa A — fechar Química e Estática
- [ ] Química: termoquímica (Hess, entalpia de formação) + sim de calorimetria.
- [ ] Química: equilíbrio químico (K, Q, Le Chatelier) + sim de perturbação.
- [ ] Química: eletroquímica (pilhas, Nernst) + sim de pilha.
- [ ] Química: cinética (lei de velocidade, Arrhenius).
- [ ] Estática: treliças (método dos nós/seções) + sim de treliça.
- [x] Estática: centro geométrico, momento estático, centroide por integração e de formas irregulares, momentos e produto de inércia (4 tópicos, 4 sims, 4 problemas Lua).
- [ ] Estática: atrito seco + sim de plano inclinado.
- [ ] Estática: esforços internos / diagramas V e M com carga distribuída.
- **Saída:** cada tópico com quiz ≥ 6, 3 exercícios, 1 problema Lua, `npm test` e `npm run e2e` verdes.

### Etapa B — demais matérias do semestre (mesma trilha)
- [ ] Cálculo II (sims: séries, campos de direção de EDO, superfícies).
- [ ] Deep Learning (sims: descida do gradiente, perceptron, backprop passo a passo — encaixa bem no Lua Lab).
- [ ] Redes II (sims: janela TCP, roteamento, subnetting no Lua Lab).
- [ ] Expressão Gráfica (sims: projeções ortogonais, vistas).
- [ ] CTS II (sem sims numéricas: estudos de caso + quizzes de argumentação).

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

## 8. Critério de aceite do MVP

- [x] 2 matérias com trilha completa, quizzes, exercícios, simulações, mapas e Lua Lab.
- [x] Funciona em viewport de celular sem rolagem horizontal da página.
- [x] Build de produção, validador de conteúdo e E2E verdes.
- [ ] Revisão humana do conteúdo contra as ementas.
- [ ] Deploy público acessível do celular.
