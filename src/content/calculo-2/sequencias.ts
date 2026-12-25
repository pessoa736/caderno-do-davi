import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "sequencias",
  title: "Sequências",
  summary:
    "Uma sequência é uma função dos inteiros positivos; a pergunta central é o que acontece com aₙ quando n cresce: ela se estabiliza num número, cresce sem limite ou oscila?",
  objectives: [
    "Decidir se uma sequência converge ou diverge e calcular o limite quando existe.",
    "Usar as propriedades dos limites, a regra de L'Hôpital e o teorema do confronto em sequências.",
    "Reconhecer e aplicar os limites frequentes: ln n / n, ⁿ√n, xⁿ, (1 + x/n)ⁿ e xⁿ/n!.",
    "Mostrar que uma sequência recursiva converge pelo teorema da sequência monótona e achar o limite pela equação L = f(L).",
    "Explicar a definição de limite com ε e N e interpretá-la como uma faixa em torno de L.",
  ],
  antes: [
    { tema: "Limite no infinito", lembrete: "1/n → 0, e k/n → 0 para qualquer k fixo. Numa fração, divida tudo pela maior potência de n." },
    { tema: "Logaritmo e exponencial", lembrete: "ln(aᵇ) = b·ln a; e^(ln x) = x; ln 1 = 0; ln e = 1." },
    { tema: "Conjugado", lembrete: "(√a − b)(√a + b) = a − b². Troca uma diferença de raízes por uma fração." },
    { tema: "Indução", lembrete: "Prove o primeiro caso e depois mostre que, valendo para n, vale para n + 1." },
  ],
  hook: {
    question:
      "Considere aₙ = (1 + 1/n)ⁿ. Para n = 1 ela vale 2; para n = 2, 2,25. A base (1 + 1/n) tende a 1, e 1 elevado a qualquer coisa é 1. Então o limite é 1? Ou, como o expoente vai ao infinito, a sequência explode?",
    answer:
      "Nenhum dos dois: o limite é **e ≈ 2,71828**. A base se aproxima de 1 exatamente na velocidade em que o expoente cresce, e as duas tendências se equilibram. \"1^∞\" é uma **forma indeterminada**: não dá para decidir olhando base e expoente separados. Escrevendo aₙ = e^(n·ln(1 + 1/n)) e usando L'Hôpital no expoente, n·ln(1 + 1/n) → 1. Em geral, (1 + x/n)ⁿ → eˣ, que é a fórmula dos juros compostos capitalizados continuamente.",
  },
  sections: [
    {
      title: "O que é uma sequência",
      body: `Uma **sequência infinita** é uma função cujo domínio é o conjunto dos inteiros positivos: aₙ = f(n). Escrevemos {aₙ} para a sequência inteira e listamos a₁, a₂, a₃, …

Há duas formas de ver uma sequência:

- **Na reta:** os pontos a₁, a₂, a₃, … marcados no eixo. Mostra para onde os termos se acumulam.
- **No plano:** os pontos (n, aₙ). Mostra a tendência, como o gráfico de uma função só nos inteiros.

Exemplos: aₙ = √n cresce sem limite; aₙ = 1/n se aproxima de 0; aₙ = (−1)ⁿ⁺¹ alterna entre 1 e −1 e não se fixa em nada.

> Sequência é a lista de termos; **série** é a soma deles. Confundir as duas é o erro mais comum da unidade: aₙ → 0 diz algo sobre a sequência, não garante que a série some um valor finito.`,
    },
    {
      title: "Convergência: a definição com ε e N",
      body: `A sequência {aₙ} **converge** para L se, para todo ε > 0, existe um inteiro N tal que

$$ n > N \\;\\Longrightarrow\\; |a_n - L| < \\varepsilon

Geometricamente: fixada uma faixa de largura 2ε em torno de y = L, a partir de algum índice N **todos** os pontos (n, aₙ) ficam dentro dela. Quanto menor o ε, mais adiante pode estar o N, mas ele sempre existe.

Se esse L não existe, a sequência **diverge**. Há dois jeitos de divergir:

- **Para o infinito:** para todo M existe N com aₙ > M depois de N. Ex.: aₙ = √n.
- **Oscilando:** os termos não se fixam, como (−1)ⁿ.

O limite, quando existe, é **único**, e alterar uma quantidade finita de termos não muda nada: só a cauda importa.`,
      pausa: { pergunta: "Se você trocar os mil primeiros termos de uma sequência que converge para 3, o limite muda?", resposta: "Não. O limite só olha a cauda: a partir de algum N, todos os termos ficam perto de 3, e mil termos trocados no começo não mexem nisso." },
    },
    {
      title: "Ferramentas para calcular limites",
      body: `**Propriedades (Teorema 1).** Se aₙ → A e bₙ → B: soma, diferença, produto, constante vezes e quociente (com B ≠ 0) passam ao limite. Com isso, frações racionais em n se resolvem dividindo pela maior potência:

$$ \\dfrac{4 - 7n^6}{n^6 + 3} = \\dfrac{4/n^6 - 7}{1 + 3/n^6} \\to -7

**Confronto (Teorema 2).** Se aₙ ≤ bₙ ≤ cₙ a partir de algum N e aₙ, cₙ → L, então bₙ → L. Serve para termos oscilantes: −1/n ≤ cos(n)/n ≤ 1/n, logo cos(n)/n → 0. O mesmo vale para (−1)ⁿ/n.

**Função contínua.** Se aₙ → L e f é contínua em L, então f(aₙ) → f(L). Ex.: √((n+1)/n) → √1 = 1.

**L'Hôpital.** Se aₙ = f(n) e f(x) → L quando x → ∞ (x real), então aₙ → L. Calcula-se o limite da função real e aplica-se L'Hôpital nela. Ex.: ln(n)/n ← (1/x)/1 → 0. Não se deriva em relação a n inteiro: é a função real que é derivada.`,
    },
    {
      title: "Limites que aparecem o tempo todo",
      body: `Os seis limites abaixo, que o Thomas reúne num único teorema, resolvem a maior parte dos exercícios:

1. ln(n)/n → 0
2. ⁿ√n → 1
3. x^(1/n) → 1, para x > 0
4. xⁿ → 0, se |x| < 1
5. (1 + x/n)ⁿ → eˣ, para todo x
6. xⁿ/n! → 0, para todo x fixo

O 6 explica uma hierarquia de crescimento que vale guardar:

$$ \\ln n \\ll n^p\\ (p > 0) \\ll b^n\\ (b > 1) \\ll n! \\ll n^n

Quem está à direita vence quem está à esquerda numa fração: 10ⁿ/n! → 0, mesmo que 10ⁿ comece muito maior.

> Formas indeterminadas como 1^∞, ∞⁰ e 0⁰ se resolvem com logaritmo: escreva aₙ = e^(ln aₙ), ache o limite do expoente e exponencie no fim.`,
      pausa: { pergunta: "Quem vence quando n → ∞: 1000ⁿ ou n!?", resposta: "n!. Depois de n = 1000, cada fator novo de n! é maior que 1000, e a fração 1000ⁿ/n! passa a encolher a cada passo, até zero. Demora, mas vence." },
    },
    {
      title: "Sequências monótonas e recursivas",
      body: `Uma sequência é **crescente** se aₙ ≤ aₙ₊₁ para todo n e **limitada superiormente** se existe M com aₙ ≤ M para todo n.

**Teorema da sequência monótona.** Toda sequência monótona e limitada converge. Se é crescente e limitada superiormente, converge para o **menor** limitante superior.

As duas hipóteses são necessárias: (−1)ⁿ é limitada e diverge, porque não é monótona; aₙ = n é monótona e diverge, porque não é limitada.

**Sequências recursivas** são definidas pelo primeiro termo e por uma regra aₙ₊₁ = f(aₙ). Roteiro:

1. Provar que é monótona: por indução, ou estudando aₙ₊₁ − aₙ.
2. Provar que é limitada, também por indução.
3. Concluir que converge para algum L.
4. Passar a regra ao limite: L = f(L), e escolher a raiz compatível com os termos.

O **método de Newton**, xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ), é uma sequência recursiva. Para f(x) = x² − 5, ele vira xₙ₊₁ = (xₙ + 5/xₙ)/2 e converge para √5. É assim que computadores calculam raízes.

> O passo 4 sozinho não prova nada: a equação L = f(L) só dá o candidato a limite **se** a sequência convergir. Com a₁ = 1 e aₙ₊₁ = 2aₙ, L = 2L dá L = 0, mas a sequência vai ao infinito.`,
      pausa: { pergunta: "Uma sequência é decrescente e nunca fica abaixo de 0. Ela converge para 0?", resposta: "Converge, porque é monótona e limitada, mas não necessariamente para 0: 1 + 1/n é decrescente, positiva, e vai a 1. O teorema garante que o limite existe, não quanto ele vale." },
    },
  ],
  workedExamples: [
    {
      statement: "Calcule lim (√(n² + 3n) − n) quando n → ∞.",
      steps: [
        "Substituir direto dá ∞ − ∞: forma indeterminada. Os dois termos crescem juntos, e o que importa é a diferença.",
        "Multiplique e divida pelo conjugado: (√(n² + 3n) − n) · (√(n² + 3n) + n)/(√(n² + 3n) + n).",
        "O numerador vira (n² + 3n) − n² = 3n.",
        "Fica 3n/(√(n² + 3n) + n). Divida numerador e denominador por n: 3/(√(1 + 3/n) + 1).",
        "Com 3/n → 0 e a continuidade da raiz: 3/(√1 + 1) = 3/2.",
        "Conferência numérica: para n = 10⁶, √(10¹² + 3·10⁶) − 10⁶ ≈ 1,4999989.",
      ],
      answer: "O limite é 3/2 = 1,5. A sequência converge.",
      porque: { pergunta: "Por que não dá para dizer que √(n² + 3n) ≈ n e responder 0?", resposta: "Porque a diferença entre os dois não some: ela vai para 1,5. Dizer que dois números grandes são parecidos não diz quanto é a diferença entre eles. O conjugado troca a diferença por uma fração, e na fração dá para ver quem domina." },
    },
    {
      statement:
        "Seja a₁ = 1 e aₙ₊₁ = √(6 + aₙ). Mostre que a sequência converge e calcule o limite.",
      steps: [
        "Primeiros termos: a₂ = √7 ≈ 2,6458; a₃ = √8,6458 ≈ 2,9404; a₄ ≈ 2,9900. Parece crescer em direção a 3.",
        "Limitada por 3, por indução: a₁ = 1 < 3; se aₙ < 3, então aₙ₊₁ = √(6 + aₙ) < √9 = 3.",
        "Crescente, por indução: a₂ = √7 > 1 = a₁; se aₙ₊₁ > aₙ, então 6 + aₙ₊₁ > 6 + aₙ, e a raiz preserva a ordem: aₙ₊₂ > aₙ₊₁.",
        "Crescente e limitada superiormente: pelo teorema da sequência monótona, converge para algum L.",
        "Passe a regra ao limite, usando a continuidade da raiz: L = √(6 + L), logo L² − L − 6 = 0, ou (L − 3)(L + 2) = 0.",
        "L = −2 é impossível, porque todos os termos são positivos. Logo L = 3.",
      ],
      answer: "A sequência é crescente e limitada por 3, logo converge, e o limite é 3.",
      porque: { pergunta: "Por que foi preciso provar que a sequência converge antes de escrever L = √(6 + L)?", resposta: "Porque essa equação só vale se o limite existir. Sem a prova ela pode dar um número falso: com a₁ = 1 e aₙ₊₁ = 2aₙ, L = 2L dá 0, e a sequência vai ao infinito." },
    },
  ],
  simulation: { id: "limite-epsilon", prompt: "Preveja: com ε = 0,01, a partir de que n todos os termos de (−1)ⁿ/n ficam na faixa? Depois diminua ε, troque a sequência e veja o N crescer, sem nunca deixar de existir." },
  moreSimulations: [{ id: "teia-recorrencia", prompt: "Diagrama de teia de uma recorrência aₙ₊₁ = g(aₙ). **Preveja** para onde vai aₙ₊₁ = √(2 + aₙ) começando em 0; depois troque para 2 + 1/aₙ e veja a teia virar espiral. Na logística, leve r de 2,8 a 3,2 e descubra quando o limite deixa de existir." }],
  mindmap: {
    label: "Sequências",
    note: "Função dos inteiros positivos: o que acontece com aₙ quando n → ∞?",
    children: [
      {
        label: "Convergência",
        note: "Existe L com |aₙ − L| < ε a partir de algum N.",
        children: [
          { label: "Definição ε–N", note: "Faixa em torno de L que prende a cauda." },
          { label: "Divergência", note: "Para ±∞ ou oscilando, como (−1)ⁿ." },
        ],
      },
      {
        label: "Ferramentas",
        note: "Como calcular o limite na prática.",
        children: [
          { label: "Propriedades", note: "Soma, produto e quociente passam ao limite." },
          { label: "Confronto", note: "Espremer entre duas que vão ao mesmo L." },
          { label: "L'Hôpital", note: "Na função real f(x) com aₙ = f(n)." },
          { label: "Função contínua", note: "f(aₙ) → f(L) se f é contínua em L." },
        ],
      },
      {
        label: "Limites frequentes",
        note: "ln n/n, ⁿ√n, xⁿ, (1 + x/n)ⁿ, xⁿ/n!.",
        children: [{ label: "ln n ≪ nᵖ ≪ bⁿ ≪ n!", note: "Hierarquia de crescimento." }],
      },
      {
        label: "Monótona e limitada",
        note: "As duas juntas garantem convergência.",
        children: [
          { label: "Recursivas", note: "Provar monotonia e limite; depois L = f(L)." },
          { label: "Método de Newton", note: "Sequência recursiva que acha raízes." },
        ],
      },
    ],
  },
  historia: {
    marcos: [
      { quando: "Século V a.C.", titulo: "Zenão e a corrida de Aquiles", texto: "Aristóteles, na *Física*, registra quatro argumentos de Zenão de Eleia contra o movimento. Num deles, Aquiles corre atrás de uma tartaruga: toda vez que chega aonde ela estava, ela já andou mais um pouco. As distâncias que faltam formam uma sequência infinita de trechos cada vez menores. O incômodo era real: como infinitos passos podem terminar? A resposta precisou de mais de dois mil anos e tem nome: limite." },
      { quando: "Século III a.C.", titulo: "Arquimedes enche a parábola de triângulos", texto: "Na *Quadratura da parábola*, Arquimedes preenche um segmento de parábola com triângulos. Cada nova leva de triângulos tem um quarto da área da leva anterior, e ele prova que a área total é $\\frac{4}{3}$ da do primeiro triângulo:\n$$1 + \\frac{1}{4} + \\frac{1}{16} + \\cdots = \\frac{4}{3}$$\nEle não usava a palavra limite. Usava o método da exaustão: provava que a área não podia ser maior nem menor que $\\frac{4}{3}$, por absurdo." },
      { quando: "1202", titulo: "Os coelhos de Fibonacci", texto: "No *Liber abaci*, o livro que levou os algarismos indo-arábicos à Europa, Leonardo de Pisa propõe um problema: quantos pares de coelhos nascem em um ano se cada par gera um novo par por mês, a partir do segundo mês de vida? A resposta é a sequência em que cada termo é a soma dos dois anteriores, $F_{n+1} = F_n + F_{n-1}$: uma sequência definida por recorrência, não por fórmula fechada." },
      { quando: "1817", titulo: "Bolzano tenta tirar o infinitésimo do cálculo", texto: "Newton e Leibniz trabalhavam com infinitésimos, quantidades menores que qualquer número e ainda assim diferentes de zero. Bernard Bolzano publica um trabalho cuja intenção declarada era livrar o cálculo dessa ideia. Ali está o começo da técnica que hoje chamamos de épsilon e delta. Quase ninguém leu na época." },
      { quando: "1821", titulo: "Cauchy escreve o curso de análise", texto: "Augustin-Louis Cauchy publica o *Cours d'analyse*, escrito para os alunos da École Polytechnique, em Paris. O objetivo era desenvolver os teoremas do cálculo com o máximo de rigor possível. Foi também o primeiro estudo rigoroso das condições para uma série infinita convergir, que é o assunto do próximo tópico." },
      { quando: "1861", titulo: "Weierstrass fecha a definição", texto: "Karl Weierstrass apresenta a definição com épsilon na forma em que ela é escrita até hoje, e passa a usar a notação $\\lim$. Com ela, \"chegar perto\" deixa de ser uma intuição e vira uma afirmação que se prova:\n$$\\forall\\, \\varepsilon > 0\\ \\exists\\, N : n > N \\Rightarrow |a_n - L| < \\varepsilon$$\nA pergunta de Zenão, enfim, tinha uma resposta exata." },
    ],
    alegorias: [
      { titulo: "O desafio da lupa", texto: "Um amigo escolhe uma lupa, tão forte quanto quiser: é o $\\varepsilon$. Você precisa responder com uma posição $N$ a partir da qual todos os termos da sequência ficam dentro da faixa que a lupa enxerga em volta de $L$. Se você sempre tem resposta, para qualquer lupa, a sequência converge para $L$.", ondeFalha: "na vida real o amigo cansa. Na definição ele nunca cansa, e o $N$ pode ter que ser enorme. E não basta alguns termos entrarem na faixa: todos depois de $N$ têm de ficar lá dentro." },
      { titulo: "O ônibus chegando ao ponto", texto: "Uma sequência convergente é como um ônibus chegando ao ponto: a cada instante a distância até o ponto diminui e, olhando de longe, ele \"chega lá\". O limite é o ponto, e não o ônibus.", ondeFalha: "o ônibus para no ponto. Uma sequência pode nunca alcançar o limite, como $\\frac{1}{n}$, que nunca vale zero, ou pode passar do ponto e voltar, oscilando em volta dele, como $\\frac{(-1)^n}{n}$, e ainda assim convergir." },
    ],
  },
  commonMistakes: [
    "Achar que 1^∞ vale 1: (1 + 1/n)ⁿ → e. Formas como 1^∞, ∞ − ∞ e ∞/∞ são indeterminadas e pedem manipulação.",
    "Confundir sequência com série: aₙ = 1/n converge para 0, mas a série Σ 1/n diverge.",
    "Achar que toda sequência limitada converge: (−1)ⁿ é limitada e oscila. Falta a monotonia.",
    "Resolver L = f(L) sem antes provar que a sequência converge: a equação só dá o candidato a limite.",
    "Aplicar L'Hôpital a uma sequência sem passar para a função real f(x), ou aplicá-lo sem ter forma indeterminada.",
  ],
  curiosities: [
    "O número e aparece como o limite de (1 + 1/n)ⁿ no estudo de juros compostos de Jacob Bernoulli, em 1683: capitalizar 100 % de juros em n parcelas cada vez menores rende, no limite, e ≈ 2,718 vezes o capital.",
    "A sequência de Fibonacci diverge, mas a razão entre termos vizinhos, Fₙ₊₁/Fₙ, converge para a razão áurea (1 + √5)/2 ≈ 1,618.",
    "O método de Newton para √5, começando em x₁ = 2, dá x₂ = 2,25, x₃ = 2,2361111 e x₄ = 2,2360679779. O erro cai de 4,3 × 10⁻⁵ para 4,2 × 10⁻¹⁰: o número de casas corretas praticamente dobra a cada passo (convergência quadrática).",
    "A definição com ε e N só ficou rigorosa no século XIX, com Cauchy e Weierstrass. Newton e Leibniz trabalhavam com infinitésimos sem essa formalização.",
  ],
  applications: [
    {
      title: "Algoritmos iterativos",
      text: "Métodos numéricos produzem sequências: Newton, bisseção, gradiente descendente, ponto fixo. A pergunta \"o algoritmo funciona?\" é a pergunta \"a sequência converge?\", e \"ele é rápido?\" é a pergunta de quão depressa |aₙ − L| cai. É a mesma matemática desta aula aplicada a cada passo de um laço.",
    },
    {
      title: "Sinais amostrados",
      text: "Um sinal digital é uma sequência: o valor medido no instante n·T. Filtros digitais são regras recursivas do tipo yₙ = a·yₙ₋₁ + b·xₙ. A estabilidade do filtro depende de |a| < 1, que é exatamente o limite aⁿ → 0 desta aula. Com |a| ≥ 1 a saída cresce ou oscila sem parar.",
    },
    {
      title: "Juros compostos",
      text: "Um capital C a uma taxa de 1 % ao mês vira Cₙ = C·1,01ⁿ depois de n meses: sequência geométrica, que diverge porque 1,01 > 1. A taxa anual de 12 % capitalizada em n períodos dá C(1 + 0,12/n)ⁿ, que converge para C·e^0,12 ≈ 1,1275·C quando n → ∞.",
    },
  ],
  quiz: [
    {
      id: "sequencias-q1",
      kind: "num",
      nivel: 1,
      prompt: "Calcule lim (4 − 7n⁶)/(n⁶ + 3) quando n → ∞.",
      answer: -7,
      tolerance: 0.01,
      explanation:
        "Divida tudo por n⁶: (4/n⁶ − 7)/(1 + 3/n⁶) → (0 − 7)/(1 + 0) = −7. Quem responde 4/3 substituiu n = 0, e não n → ∞. Quem responde 0 achou que o denominador \"ganha\", mas os graus são iguais: o limite é a razão dos coeficientes dominantes.",
    },
    {
      id: "sequencias-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "A sequência aₙ = (−1)ⁿ/n:",
      options: [
        "converge para 0, pelo teorema do confronto",
        "diverge, porque o sinal alterna",
        "converge para 1",
        "não tem limite, porque (−1)ⁿ não tem",
      ],
      correct: 0,
      explanation:
        "−1/n ≤ (−1)ⁿ/n ≤ 1/n e os dois extremos vão a 0, então aₙ → 0. \"Sinal alterna, então diverge\" vale para (−1)ⁿ, não para (−1)ⁿ/n: o 1/n encolhe a oscilação. A última opção aplica a regra do produto sem a hipótese dela, que pede que os dois fatores tenham limite.",
    },
    {
      id: "sequencias-q3",
      kind: "num",
      nivel: 2,
      prompt: "Calcule lim (1 + 3/n)ⁿ quando n → ∞.",
      answer: 20.0855,
      alternativas: ["e³", "3e", "e", "1"],
      tolerance: 0.01,
      explanation:
        "É o limite (1 + x/n)ⁿ → eˣ com x = 3: e³. Responder 1 é tratar 1^∞ como 1. Responder e é esquecer o 3, e 3e é deixar o 3 fora do expoente.",
    },
    {
      id: "sequencias-q4",
      kind: "mcq",
      nivel: 2,
      prompt: "Sobre o teorema da sequência monótona, qual afirmação é verdadeira?",
      options: [
        "Toda sequência limitada converge.",
        "Toda sequência crescente converge.",
        "Toda sequência crescente e limitada superiormente converge.",
        "Toda sequência convergente é monótona.",
      ],
      correct: 2,
      explanation:
        "É preciso ter as duas hipóteses juntas. (−1)ⁿ é limitada e diverge, o que derruba a primeira. aₙ = n é crescente e diverge, o que derruba a segunda. (−1)ⁿ/n converge e não é monótona, o que derruba a quarta: a recíproca do teorema é falsa.",
    },
    {
      id: "sequencias-q7",
      kind: "mcq",
      nivel: 2,
      prompt: "Quanto vale lim ⁿ√n = lim n^(1/n)?",
      options: ["0", "e", "1", "∞"],
      correct: 2,
      explanation:
        "ln(n^(1/n)) = ln(n)/n → 0, logo n^(1/n) → e⁰ = 1. A base cresce, o que leva a pensar em ∞, mas a raiz n-ésima encolhe mais depressa. Pensar em 0 é confundir com 1/n. Pensar em e é confundir com (1 + 1/n)ⁿ.",
    },
    {
      id: "sequencias-q9",
      kind: "mcq",
      nivel: 2,
      prompt: "A sequência aₙ = n²/2ⁿ:",
      options: [
        "diverge, porque n² → ∞",
        "converge a 0, porque 2ⁿ cresce mais rápido que qualquer potência de n",
        "converge a 1, porque numerador e denominador vão a ∞",
        "não dá para decidir sem calcular muitos termos",
      ],
      correct: 1,
      explanation: "Exponencial com base maior que 1 vence qualquer potência: n²/2ⁿ → 0. O primeiro distrator olha só o numerador; o terceiro trata ∞/∞ como 1, e ∞/∞ é indeterminação, não resultado.",
    },
    {
      id: "sequencias-q5",
      kind: "num",
      nivel: 3,
      prompt: "Calcule lim (√(n² + n) − n) quando n → ∞.",
      answer: 0.5,
      tolerance: 0.01,
      explanation:
        "Pelo conjugado: n/(√(n² + n) + n) = 1/(√(1 + 1/n) + 1) → 1/2. Responder 0 vem de achar que √(n² + n) ≈ n e que a diferença some. Mas a diferença entre dois termos que crescem pode ficar finita: aqui ela tende a 1/2.",
    },
    {
      id: "sequencias-q6",
      kind: "num",
      nivel: 3,
      prompt:
        "Seja a₁ = 0 e aₙ₊₁ = √(2 + aₙ). A sequência é crescente e limitada por 2. Qual é o seu limite?",
      answer: 2,
      tolerance: 0.001,
      explanation:
        "Como ela converge, L = √(2 + L), logo L² − L − 2 = 0, ou (L − 2)(L + 1) = 0. Fica L = 2, porque L = −1 é negativo e todos os termos são ≥ 0. Quem resolve só L = 2 + L acaba numa equação sem solução, por ter esquecido a raiz.",
    },
    {
      id: "sequencias-q8",
      kind: "mcq",
      nivel: 3,
      prompt: "A sequência aₙ = 10ⁿ/n!:",
      options: [
        "diverge para ∞, porque 10ⁿ é exponencial",
        "converge para 0",
        "converge para 10",
        "oscila",
      ],
      correct: 1,
      explanation:
        "É o limite xⁿ/n! → 0 com x = 10. Os primeiros termos crescem até n = 10, e depois cada novo fator 10/(n+1) é menor que 1, então os termos despencam. A primeira opção julga pelo começo da sequência, mas o limite só depende da cauda. Fatorial vence exponencial.",
    },
    {
      id: "sequencias-q11",
      kind: "mcq",
      nivel: 3,
      prompt: "Sabe-se que |aₙ| → 3. O que se pode concluir sobre aₙ?",
      options: [
        "aₙ → 3",
        "aₙ → 3 ou aₙ → −3, um dos dois",
        "aₙ pode não convergir, como aₙ = 3·(−1)ⁿ",
        "aₙ → 0",
      ],
      correct: 2,
      explanation: "Para o limite 0 vale: |aₙ| → 0 implica aₙ → 0. Para outro valor não: 3·(−1)ⁿ tem módulo sempre 3 e fica pulando entre 3 e −3. O segundo distrator parece prudente, mas a sequência pode não escolher nenhum dos dois.",
    },
    {
      id: "sequencias-q10",
      kind: "num",
      nivel: 4,
      prompt: "Calcule lim (1 + 1/n²)ⁿ quando n → ∞.",
      answer: 1,
      tolerance: 0.005,
      explanation: "Escreva (1 + 1/n²)ⁿ = [(1 + 1/n²)^(n²)]^(1/n). O colchete tende a e, e o expoente 1/n tende a 0: o limite é e⁰ = 1. A armadilha é responder e: o expoente precisa crescer na mesma ordem que o denominador, n² e n², para dar e.",
    },
    {
      id: "sequencias-q14",
      kind: "num",
      nivel: 4,
      prompt: "Calcule lim (2ⁿ + 3ⁿ)^(1/n) quando n → ∞.",
      answer: 3,
      tolerance: 0.005,
      explanation: "Ponha 3ⁿ em evidência: (2ⁿ + 3ⁿ)^(1/n) = 3·(1 + (2/3)ⁿ)^(1/n). Como 1 ≤ (1 + (2/3)ⁿ)^(1/n) ≤ 2^(1/n) → 1, o confronto dá 3: vence a parcela maior.",
    },
    {
      id: "sequencias-q15",
      kind: "num",
      nivel: 4,
      prompt: "Calcule lim (n/(n + 1))ⁿ quando n → ∞.",
      answer: 0.367879,
      alternativas: ["1/e", "1", "e", "0"],
      tolerance: 0.001,
      explanation: "(n/(n + 1))ⁿ = 1/(1 + 1/n)ⁿ → 1/e. Parece tender a 1, porque a base tende a 1, mas 1^∞ é indeterminação. Responder e é não ver que a fração está invertida.",
    },
    {
      id: "sequencias-q12",
      kind: "num",
      nivel: 5,
      prompt: "Seja a₁ = 2 e aₙ₊₁ = 2 + 1/aₙ. A sequência não é monótona: 2; 2,5; 2,4; 2,4167… mas converge. Qual é o limite?",
      answer: 2.41421,
      alternativas: ["1 + √2", "1 − √2", "29/12", "2 + 2√2"],
      tolerance: 0.0005,
      explanation: "Se aₙ → L, passando ao limite na recorrência, L = 2 + 1/L, ou seja, L² − 2L − 1 = 0, com raízes 1 ± √2. Nenhum termo é menor que 2, então L = 1 + √2. A fração 29/12 é só o quarto termo. O teorema da sequência monótona não serve aqui: a convergência vem de a função 2 + 1/x encurtar distâncias para x ≥ 2.",
    },
    {
      id: "sequencias-q13",
      kind: "num",
      nivel: 5,
      prompt: "Calcule lim ⁿ√(n!)/n quando n → ∞.",
      answer: 0.367879,
      alternativas: ["1/e", "1/2", "1", "0"],
      tolerance: 0.002,
      explanation: "Tome o logaritmo: ln(ⁿ√(n!)/n) = (1/n)·Σ ln(k/n), de k = 1 a n. É uma soma de Riemann de ln x em [0, 1], que tende a ∫₀¹ ln x dx = −1. O limite é e⁻¹ = 1/e. A expressão é a média geométrica de 1/n, 2/n, …, n/n, e 1/2 é o limite da média aritmética.",
    },
  ],
  problemIds: [],
};
