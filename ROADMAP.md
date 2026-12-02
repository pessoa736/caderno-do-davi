# Roadmap — Estudos ECT

Documento vivo. Prioridade fixa: **metodologia > velocidade > aparência**. Itens com checkbox são rastreáveis; nada aqui tem prazo inventado.

## 1. Estado atual (v0.1)

Duas matérias completas na trilha didática padrão (ver `docs/METODOLOGIA.md`):

| Matéria | Tópicos | Questões | Problemas de código | Simulações |
|---|---|---|---|---|
| Química Geral | estrutura atômica · ligações · estequiometria · gases ideais | 28 | 8 | configuração eletrônica · eletronegatividade · reagente limitante · gás ideal |
| Estática | vetores de força · equilíbrio da partícula · momento · equilíbrio de corpo rígido | 28 | 8 | soma de vetores · equilíbrio de cabos · momento de força · viga biapoiada |

Infra: Next.js 16 (App Router, SSG) · TS · Tailwind v4 · shadcn/ui · API de correção · repetição espaçada local · mapas mentais SVG.

## 2. Verificado (execução real, 02/12/2026)

- [x] `npm test` — 2 matérias, 8 tópicos, 56 questões, 16 problemas; `solution` == `reference` em todos os testes.
- [x] `npm run typecheck` sem erros.
- [x] `npm run build` (webpack, Termux) — 33 páginas estáticas + 3 rotas de API.
- [x] API: os 16 problemas aceitam a solução correta (N/N + devolve solução) e rejeitam resposta errada (0/N, sem solução); `GET` não vaza `reference` nem esperado dos ocultos; 404 e 400 corretos.
- [x] Chromium headless em viewport 412×892 (celular): 14 rotas sem exceção de runtime, sem rolagem horizontal da página, as 8 simulações carregam.
- [x] Fluxos: palpite trava o botão até escrever; quiz grava cartão Leitner; loop infinito no playground é morto em 3 s; submissão correta marca o problema como resolvido.

## 3. Implementado mas não verificado

- [ ] Interação por toque real nos sliders (testado só via CDP, não com dedo).
- [ ] Tema claro/escuro visualmente em todas as simulações.
- [ ] Revisão espaçada ao longo de dias reais (lógica revisada, não exercitada com o relógio).
- [ ] Acessibilidade: leitor de tela, foco por teclado nas simulações, contraste.
- [ ] Desempenho medido (Lighthouse/Web Vitals) — a arquitetura favorece (SSG + simulação em chunk separado), mas não há número.

## 4. Riscos e pontos de atenção

- **Conteúdo escrito com IA**: números foram recalculados, mas precisa de revisão humana contra as ementas da ECT/UFRN e as listas dos professores. Curiosidades a conferir: ponte Rio–Niterói (classificação do vão), foto da ponte Forth com Kaichi Watanabe (1887), desafio da catenária (1690/1691), fração de N proteico vindo do Haber–Bosch (estimativa de Smil).
- Questões numéricas com sinal (convenção de momento/força) exigem sinal correto; o placeholder avisa, mas pode frustrar.
- Progresso só no `localStorage`: trocar de navegador/celular perde tudo.
- Notas dos testes ocultos aparecem quando o caso falha (servem de dica — decisão consciente).

## 5. Lacunas de engenharia

- [ ] Testes de componente/E2E versionados no repo (hoje o E2E é um script CDP em scratch).
- [ ] CI (GitHub Actions): `npm test`, typecheck, build.
- [ ] Deploy (Vercel — API exige runtime Node; GH Pages não serve).
- [ ] Rate limit simples na rota `submit` se for público.
- [ ] `"type": "module"` no package.json para silenciar o aviso do `npm test`.

## 6. Próximas etapas

### Etapa A — fechar Química e Estática
- [ ] Química: termoquímica (Hess, entalpia de formação) + sim de calorimetria.
- [ ] Química: equilíbrio químico (K, Q, Le Chatelier) + sim de perturbação.
- [ ] Química: eletroquímica (pilhas, Nernst) + sim de pilha.
- [ ] Química: cinética (lei de velocidade, Arrhenius).
- [ ] Estática: treliças (método dos nós/seções) + sim de treliça.
- [ ] Estática: centroide e momento de inércia de área + sim de figura composta.
- [ ] Estática: atrito seco + sim de plano inclinado.
- [ ] Estática: esforços internos / diagramas V e M com carga distribuída.
- **Saída:** cada tópico com quiz ≥ 6, 2 problemas, `npm test` verde.

### Etapa B — demais matérias do semestre (mesma trilha)
- [ ] Cálculo II (sims: séries, campos de direção de EDO, superfícies).
- [ ] Deep Learning (sims: descida do gradiente, perceptron, backprop passo a passo — encaixa muito bem com playground).
- [ ] Redes II (sims: janela TCP, roteamento, subnetting no playground).
- [ ] Expressão Gráfica (sims: projeções ortogonais, vistas).
- [ ] CTS II (sem sims numéricas: estudos de caso + quizzes de argumentação).

### Etapa C — playground
- [ ] Python via Pyodide carregado sob demanda (só quando o aluno escolher Python — não pesar o JS inicial).
- [ ] Editor com realce de sintaxe leve (CodeMirror 6 em chunk dinâmico) — só se não piorar o tempo de carga no celular.
- [ ] Problemas "debug": código com bug plantado para corrigir.

### Etapa D — metodologia, refinamentos
- [ ] Exemplos com passos apagados progressivamente (faded examples).
- [ ] "Explique com suas palavras" (autoexplicação) após cada exemplo.
- [ ] Exportar/importar progresso (JSON) para trocar de aparelho.
- [ ] PWA offline (estudar no ônibus sem internet).

## 7. Critério de aceite do MVP

- [x] 2 matérias com trilha completa, quizzes, simulações, mapas e problemas.
- [x] Funciona em viewport de celular sem rolagem horizontal da página.
- [x] Build de produção e validador de conteúdo verdes.
- [ ] Revisão humana do conteúdo contra as ementas.
- [ ] Deploy público acessível do celular.
