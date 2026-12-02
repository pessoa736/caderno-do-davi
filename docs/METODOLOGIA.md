# Metodologia

Prioridade do projeto: **metodologia > velocidade > aparência**. Cada decisão de UI abaixo existe por causa de um resultado de pesquisa em aprendizagem com efeito replicado, não por estética.

| Técnica | Evidência (resumo) | Onde está no site |
|---|---|---|
| **Prática de recuperação** (testing effect) | Tentar lembrar fortalece a memória mais do que reler (Roediger & Karpicke, 2006; Dunlosky et al., 2013 — utilidade "alta"). | Quiz no fim de cada tópico; página Revisão. |
| **Repetição espaçada** | Distribuir revisões no tempo supera estudar tudo de uma vez (Cepeda et al., 2006; Dunlosky — utilidade "alta"). | Caixas de Leitner em `src/lib/progress.ts`: intervalos 1, 3, 7, 16, 35 dias; erro volta para hoje. |
| **Prática intercalada** | Misturar tipos de problema ensina a *escolher* o método (Rohrer & Taylor, 2007). | Revisão mistura Química e Estática; "10 novas misturadas". |
| **Exemplos resolvidos** (worked examples) | Para iniciantes, estudar soluções passo a passo reduz carga cognitiva e acelera a aquisição (Sweller, teoria da carga cognitiva). | "Exemplos resolvidos": um passo por vez, com convite a prever o próximo. |
| **Geração / pré-teste** | Tentar responder antes de aprender, mesmo errando, melhora a retenção do que vem depois (Richland, Kornell & Kao, 2009). | Bloco "Antes de estudar: preveja" — o botão só libera depois do palpite. |
| **Prever–Observar–Explicar** | Confrontar uma previsão com o resultado gera conflito cognitivo e mudança conceitual (White & Gunstone). | Cada simulação começa com uma pergunta de previsão. |
| **Codificação dupla** | Palavras + representação visual formam duas rotas de memória (Paivio; Mayer, multimídia). | Mapas mentais e simulações com diagramas lado a lado com números. |
| **Organizador prévio** | Mostrar a estrutura antes dos detalhes dá "ganchos" para o novo conteúdo (Ausubel). | Mapa mental vem **antes** da teoria. |
| **Feedback imediato e explicativo** | Feedback que explica o porquê (não só certo/errado) corrige concepções erradas. | Toda questão mostra a explicação, inclusive do erro típico por trás de cada distrator. |
| **Aprendizagem ativa / transferência** | Aplicar o conceito numa tarefa nova (aqui: algoritmo) exige compreensão, não memorização. | Problemas de programação por tópico, com testes ocultos. |

## O que foi deliberadamente evitado

- **Releitura e destaque** como estratégia principal: baixa utilidade (Dunlosky et al., 2013). Por isso a teoria é curta e o tempo vai para quiz/simulação/código.
- **"Estilos de aprendizagem"**: sem evidência de que adaptar o conteúdo ao "estilo" do aluno ajude (Pashler et al., 2008).
- **Gamificação vazia** (pontos, streaks): o único "placar" é domínio — quiz ≥ 80% e problemas resolvidos.

## Sequência fixa de um tópico

1. Preveja (pergunta-gatilho) → 2. Mapa mental → 3. Teoria curta → 4. Exemplos resolvidos + erros comuns → 5. Simulação (POE) → aplicações e curiosidades → quiz → código.

A ordem é a mesma em todas as matérias para que a estrutura não consuma atenção.

## Referências

- Dunlosky, J. et al. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest*, 14(1).
- Roediger, H. L. & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science*, 17(3).
- Cepeda, N. J. et al. (2006). Distributed practice in verbal recall tasks. *Psychological Bulletin*, 132(3).
- Rohrer, D. & Taylor, K. (2007). The shuffling of mathematics problems improves learning. *Instructional Science*, 35.
- Richland, L. E., Kornell, N. & Kao, L. S. (2009). The pretesting effect. *Journal of Experimental Psychology: Applied*, 15(3).
- Sweller, J. (1988). Cognitive load during problem solving. *Cognitive Science*, 12(2).
- Pashler, H. et al. (2008). Learning styles: concepts and evidence. *Psychological Science in the Public Interest*, 9(3).
