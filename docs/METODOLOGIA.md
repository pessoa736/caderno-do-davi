# Metodologia

Prioridade do projeto: **metodologia > velocidade > aparência**. Cada decisão de UI abaixo existe por causa de um resultado de pesquisa em aprendizagem com efeito replicado, não por estética.

| Técnica | Evidência (resumo) | Onde está no site |
|---|---|---|
| **Prática de recuperação** (testing effect) | Tentar lembrar fortalece a memória mais do que reler (Roediger & Karpicke, 2006; Dunlosky et al., 2013 — utilidade "alta"). | Quiz no fim de cada tópico; página Revisão. |
| **Repetição espaçada** | Distribuir revisões no tempo supera estudar tudo de uma vez (Cepeda et al., 2006; Dunlosky — utilidade "alta"). | Caixas de Leitner em `src/lib/progress.ts`: intervalos 1, 3, 7, 16, 35 dias; erro volta para hoje. |
| **Prática intercalada** | Misturar tipos de problema ensina a *escolher* o método (Rohrer & Taylor, 2007). | A Revisão mistura as matérias e unidades do recorte. |
| **Exemplos resolvidos** (worked examples) | Para iniciantes, estudar soluções passo a passo reduz carga cognitiva e acelera a aquisição (Sweller, teoria da carga cognitiva). | "Exemplos resolvidos": um passo por vez, com convite a prever o próximo. |
| **Geração / pré-teste** | Tentar responder antes de aprender, mesmo errando, melhora a retenção do que vem depois (Richland, Kornell & Kao, 2009). | Bloco "Antes de estudar: preveja" — o botão só libera depois do palpite. |
| **Prever–Observar–Explicar** | Confrontar uma previsão com o resultado gera conflito cognitivo e mudança conceitual (White & Gunstone). | Cada simulação começa com uma pergunta de previsão. |
| **Codificação dupla** | Palavras + representação visual formam duas rotas de memória (Paivio; Mayer, multimídia). | Mapas mentais e simulações com diagramas lado a lado com números. |
| **Organizador prévio** | Mostrar a estrutura antes dos detalhes dá "ganchos" para o novo conteúdo (Ausubel). | Mapa mental vem **antes** da teoria. |
| **Feedback imediato e explicativo** | Feedback que explica o porquê (não só certo/errado) corrige concepções erradas. | Toda questão mostra a explicação, inclusive do erro típico por trás de cada distrator. |
| **Prática deliberada com conferência** | Resolver sozinho e só depois conferir mantém a geração ativa; a resolução aberta um passo por vez evita ficar travado sem entregar tudo (Sweller, exemplos resolvidos; Dunlosky et al., 2013, prática de recuperação). | Aba Exercícios: 10 a 15 por tópico, resposta numérica com tolerância, ou valor exato de marcar (15π/2, e³, √2/4) quando o número digitado seria comprido; as alternativas erradas são os erros comuns daquela conta. A resolução abre passo a passo. A primeira resposta entra na fila da Revisão, onde os exercícios só aparecem se a pessoa pedir. |
| **Problemas de Parsons** (montar o código a partir de blocos embaralhados) | Para iniciantes, montar blocos costuma ser mais eficiente do que escrever o código equivalente — exceto quando a solução é incomum (Haynes & Ericson, 2021; comparação com consertar e escrever código em Ericson, Margulieux & Rick, 2017). Menos digitação também ajuda no celular. | Lua Lab (sub-categoria opcional, aba Lua de cada tópico): **Blocos** (com armadilhas que ensinam erros comuns), **Ideia** (pseudocódigo em português) e **Editor** livre; os casos de teste rodam no próprio navegador. |

## O que foi deliberadamente evitado

- **Releitura e destaque** como estratégia principal: baixa utilidade (Dunlosky et al., 2013). Por isso a teoria é curta e o tempo vai para quiz, simulação e exercícios.
- **"Estilos de aprendizagem"**: sem evidência de que adaptar o conteúdo ao "estilo" do aluno ajude (Pashler et al., 2008).
- **Gamificação vazia** (pontos, streaks): o único "placar" é domínio — quiz ≥ 80%. Os problemas em Lua são opcionais e não entram nessa conta (desde 08/12/2026).

## Sequência fixa de um tópico

O tópico é uma página com abas, na mesma ordem em todas as matérias:

1. **Ler** — preveja (pergunta-gatilho) → mapa mental → teoria curta → exemplos resolvidos + erros comuns.
2. **Simular** — simulação no formato prever–observar–explicar.
3. **Quiz** — com feedback explicativo; alimenta a revisão espaçada.
4. **Exercícios** — papel e lápis, resolução aberta por etapas; a primeira resposta também vai para a revisão espaçada.
5. **Curiosidades** — aplicações reais e curiosidades.
6. **Lua** (opcional, só nos tópicos que têm) — programar a conta; é uma sub-categoria, não o modelo do site.

As abas são navegação, não trava: dá para ir direto a qualquer uma (o `#hash` da URL guarda a aba), e o botão "Próxima etapa" no fim de cada aba mantém a sequência sem obrigar. A ordem é a mesma em todas as matérias para que a estrutura não consuma atenção.

## Referências

- Dunlosky, J. et al. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest*, 14(1).
- Roediger, H. L. & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science*, 17(3).
- Cepeda, N. J. et al. (2006). Distributed practice in verbal recall tasks. *Psychological Bulletin*, 132(3).
- Rohrer, D. & Taylor, K. (2007). The shuffling of mathematics problems improves learning. *Instructional Science*, 35.
- Richland, L. E., Kornell, N. & Kao, L. S. (2009). The pretesting effect. *Journal of Experimental Psychology: Applied*, 15(3).
- Sweller, J. (1988). Cognitive load during problem solving. *Cognitive Science*, 12(2).
- Pashler, H. et al. (2008). Learning styles: concepts and evidence. *Psychological Science in the Public Interest*, 9(3).
- Haynes, C. C. & Ericson, B. J. (2021). Problem-solving efficiency and cognitive load for adaptive Parsons problems vs. writing the equivalent code. *CHI '21*. doi:10.1145/3411764.3445292
- Ericson, B. J., Margulieux, L. E. & Rick, J. (2017). Solving Parsons problems versus fixing and writing code. *Koli Calling '17*. doi:10.1145/3141880.3141895
