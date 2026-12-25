import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "series-e-testes",
  title: "Séries Infinitas e Testes de Convergência",
  summary:
    "Uma série é o limite das somas parciais; geométrica, p-série e telescópica têm resposta pronta, e os testes da divergência, integral, comparação, razão, raiz e Leibniz decidem as demais.",
  objectives: [
    "Calcular a soma de séries geométricas e telescópicas pela sequência de somas parciais.",
    "Usar o teste do n-ésimo termo para provar divergência, sabendo que ele nunca prova convergência.",
    "Escolher e aplicar o teste adequado: integral, comparação direta, comparação no limite, razão, raiz ou Leibniz.",
    "Classificar uma série como absolutamente convergente, condicionalmente convergente ou divergente.",
    "Estimar o erro ao truncar uma série alternada ou uma série de termos positivos pelo teste da integral.",
  ],
  prerequisites: ["sequencias"],
  antes: [
    { tema: "Sequência e série", lembrete: "Sequência é a lista de termos; série é a soma deles. A série converge quando a sequência das somas parciais converge." },
    { tema: "Soma geométrica finita", lembrete: "a + ar + … + arⁿ⁻¹ = a(1 − rⁿ)/(1 − r), para r ≠ 1." },
    { tema: "Integral imprópria", lembrete: "∫₁^∞ x⁻ᵖ dx é o limite da integral de 1 até b, com b → ∞. Dá 1/(p − 1) se p > 1, e infinito se p ≤ 1." },
    { tema: "Fatorial", lembrete: "n! = n·(n − 1)·…·1, e por isso (n + 1)!/n! = n + 1." },
  ],
  hook: {
    question:
      "Os termos de 1 + 1/2 + 1/3 + 1/4 + … tendem a zero. Somando os termos até que a soma passe de 10, quantos termos você precisa: uns 100? Uns 1000? E a soma infinita, dá um número finito?",
    answer:
      "Precisa de **12 367 termos** para passar de 10, e a soma infinita **diverge**: cresce como ln n + 0,5772… e passa de qualquer valor, só que cada vez mais devagar. Para passar de 100 seriam cerca de 1,5 × 10⁴³ termos. Os termos irem a zero é **necessário** para a série convergir, mas não basta. Oresme provou isso por volta de 1350: agrupe 1/3 + 1/4 > 1/2, 1/5 + … + 1/8 > 1/2, e assim por diante. São infinitos blocos de pelo menos 1/2.",
  },
  sections: [
    {
      title: "Série = limite das somas parciais",
      body: `Dada uma sequência {aₙ}, a **série** Σ aₙ é o limite da sequência de **somas parciais**:

$$ s_n = a_1 + a_2 + \\cdots + a_n \\qquad \\sum a_n = \\lim s_n

Se sₙ → S finito, a série **converge** e tem soma S. Caso contrário, **diverge**.

**Teste do n-ésimo termo (divergência).** Se Σ aₙ converge, então aₙ → 0. Logo:

$$ a_n \\not\\to 0 \\;\\Longrightarrow\\; \\sum a_n \\text{ diverge}

> A recíproca é **falsa**. aₙ → 0 não garante nada: a harmônica Σ 1/n diverge com 1/n → 0. Este teste só serve para derrubar séries, nunca para aprovar.

**Para termos positivos**, sₙ é crescente. Pelo teorema da sequência monótona, Σ aₙ converge se e só se as somas parciais são limitadas. Todos os testes para termos positivos são jeitos diferentes de provar, ou de refutar, essa limitação.`,
      pausa: { pergunta: "Você sabe que aₙ → 0. O que já pode concluir sobre a série Σ aₙ?", resposta: "Nada. Ela pode convergir, como Σ 1/n², ou divergir, como Σ 1/n. O teste do n-ésimo termo só decide quando aₙ não vai a zero." },
    },
    {
      title: "As três séries com resposta pronta",
      body: `**Geométrica.** Σ a·rⁿ⁻¹ = a + ar + ar² + …, com a ≠ 0:

$$ \\text{converge para } \\dfrac{a}{1-r} \\text{ se } |r| < 1; \\quad \\text{diverge se } |r| \\ge 1

A fórmula sai de sₙ = a(1 − rⁿ)/(1 − r) e de rⁿ → 0. **Cuidado com o primeiro termo**: Σₙ₌₁ (1/3)ⁿ começa em 1/3, e a soma é (1/3)/(1 − 1/3) = 1/2, não 1/(1 − 1/3).

**p-série.** Σ 1/nᵖ:

$$ \\text{converge se } p > 1; \\quad \\text{diverge se } p \\le 1

A **harmônica**, com p = 1, é o caso de fronteira e diverge.

**Telescópica.** Os termos se cancelam em cadeia. Com frações parciais:

$$ \\dfrac{1}{n(n+1)} = \\dfrac{1}{n} - \\dfrac{1}{n+1} \\;\\Longrightarrow\\; s_n = 1 - \\dfrac{1}{n+1} \\to 1

Para somar uma telescópica, escreva sₙ, veja o que sobra depois dos cancelamentos e tome o limite.`,
    },
    {
      title: "Testes para termos positivos: integral e comparação",
      body: `**Integral (Thomas 11.3).** Se aₙ = f(n), com f contínua, positiva e decrescente para x ≥ N, então Σ aₙ e ∫_N^∞ f(x) dx **convergem ou divergem juntas**. É daqui que sai a p-série: ∫₁^∞ x⁻ᵖ dx = 1/(p − 1) para p > 1.

> O valor da integral **não é** a soma da série. ∫₁^∞ dx/(x² + 1) = π/4 ≈ 0,785, enquanto Σ 1/(n² + 1) ≈ 1,077.

Estimativa do resto Rₙ = S − sₙ:

$$ \\int_{n+1}^{\\infty} f(x)\\,dx \\;\\le\\; R_n \\;\\le\\; \\int_{n}^{\\infty} f(x)\\,dx

**Comparação direta (11.4).** Com 0 ≤ aₙ ≤ bₙ: se Σ bₙ converge, Σ aₙ converge; se Σ aₙ diverge, Σ bₙ diverge. Ser **menor que uma divergente** ou **maior que uma convergente** não decide nada.

**Comparação no limite.** Com aₙ, bₙ > 0 e c = lim aₙ/bₙ:

- 0 < c < ∞: as duas séries têm o mesmo comportamento;
- c = 0 e Σ bₙ converge: Σ aₙ converge;
- c = ∞ e Σ bₙ diverge: Σ aₙ diverge.

Para escolher bₙ, fique só com os termos dominantes: (2n² + 3n)/√(5 + n⁵) ~ 2n²/n^(5/2) = 2/√n, que diverge.`,
      pausa: { pergunta: "Você mostrou que aₙ ≤ 1/n para todo n. A comparação decide alguma coisa?", resposta: "Não. Ser menor que uma série que diverge não diz nada: 1/n² e 1/(2n) são os dois menores que 1/n, e só o primeiro converge. Para provar convergência, compare com uma maior que converge." },
    },
    {
      title: "Razão e raiz",
      body: `Os dois testes comparam a série, por baixo dos panos, com uma geométrica.

**Razão (D'Alembert).** ρ = lim |aₙ₊₁/aₙ|.

**Raiz (Cauchy).** ρ = lim ⁿ√|aₙ|.

Em ambos:

$$ \\rho < 1:\\ \\text{converge} \\qquad \\rho > 1\\ (\\text{ou } \\infty):\\ \\text{diverge} \\qquad \\rho = 1:\\ \\text{inconclusivo}

- **Razão** é a escolha natural quando há **fatoriais** ou produtos: (n+1)!/n! = n + 1 simplifica tudo.
- **Raiz** é a escolha natural quando o termo é uma **potência n-ésima** inteira, (…)ⁿ.
- **Os dois falham em p-séries**: para 1/n e para 1/n², ρ = 1. A primeira diverge e a segunda converge, e nenhum dos dois testes vê a diferença. Para termos racionais em n, use comparação ou integral.

Ex.: Σ n!/nⁿ tem razão aₙ₊₁/aₙ = (n/(n+1))ⁿ = 1/(1 + 1/n)ⁿ → 1/e < 1, logo converge.`,
      pausa: { pergunta: "O teste da razão deu ρ = 1 em Σ 1/n³. Então ela diverge?", resposta: "Não: ρ = 1 é inconclusivo. Esta é uma p-série com p = 3, maior que 1, e converge. Em frações de potências de n a razão sempre dá 1, e é preciso outro teste." },
    },
    {
      title: "Séries alternadas e convergência absoluta",
      body: `**Leibniz.** A série Σ (−1)ⁿ⁺¹ uₙ converge se:

1. uₙ > 0;
2. uₙ₊₁ ≤ uₙ a partir de algum N (decrescente);
3. uₙ → 0.

**Estimativa do erro.** O erro ao parar em sₙ é no máximo o primeiro termo desprezado, e tem o sinal dele:

$$ |S - s_n| \\le u_{n+1}

**Convergência absoluta.** Se Σ |aₙ| converge, então Σ aₙ converge. Isso vale para qualquer distribuição de sinais.

**Classificação final:**

- **Absolutamente convergente:** Σ |aₙ| converge. Ex.: Σ (−1)ⁿ/n².
- **Condicionalmente convergente:** Σ aₙ converge, mas Σ |aₙ| diverge. Ex.: a harmônica alternada Σ (−1)ⁿ⁺¹/n, que converge para ln 2 ≈ 0,693.
- **Divergente.**

**Roteiro de prova:**

1. aₙ ↛ 0? Diverge, e acabou.
2. É geométrica, p-série ou telescópica?
3. É alternada? Use Leibniz, depois teste |aₙ| para separar absoluta de condicional.
4. Tem fatorial ou potência n-ésima? Use razão ou raiz.
5. É racional em n, ou parecida com uma conhecida? Use comparação ou comparação no limite.
6. Nada disso e f é fácil de integrar? Use o teste da integral.`,
    },
  ],
  workedExamples: [
    {
      statement: "Calcule a soma Σₙ₌₁^∞ (2/3ⁿ + 1/(n(n+1))).",
      steps: [
        "A soma de duas séries convergentes é a soma das somas. Separe em Σ 2/3ⁿ + Σ 1/(n(n+1)).",
        "Primeira: geométrica com primeiro termo a = 2/3 (para n = 1) e razão r = 1/3. Soma = (2/3)/(1 − 1/3) = (2/3)/(2/3) = 1.",
        "Segunda: telescópica. 1/(n(n+1)) = 1/n − 1/(n+1).",
        "sₙ = (1 − 1/2) + (1/2 − 1/3) + … + (1/n − 1/(n+1)) = 1 − 1/(n+1).",
        "lim sₙ = 1.",
        "Total: 1 + 1 = 2.",
      ],
      answer: "A série converge e soma 2.",
      porque: { pergunta: "Por que pode separar essa série em duas somas?", resposta: "Porque cada pedaço converge sozinho, e o limite da soma é a soma dos limites. Se os pedaços divergem, não pode: Σ (1/n − 1/(n + 1)) vale 1, mas separada vira ∞ − ∞." },
    },
    {
      statement:
        "Classifique Σₙ₌₁^∞ (−1)ⁿ⁺¹/√n (absoluta, condicional ou divergente) e diga quantos termos garantem erro menor que 0,1.",
      steps: [
        "Teste do n-ésimo termo: 1/√n → 0. Ele não decide nada, então siga em frente.",
        "É alternada com uₙ = 1/√n: positiva, decrescente e → 0. Por Leibniz, **converge**.",
        "Absoluta? Σ |aₙ| = Σ 1/n^(1/2) é uma p-série com p = 1/2 ≤ 1, e **diverge**.",
        "Converge, mas não absolutamente: a convergência é **condicional**.",
        "Erro: |S − sₙ| ≤ uₙ₊₁ = 1/√(n+1). Queremos 1/√(n+1) < 0,1, ou seja, √(n+1) > 10, ou n + 1 > 100.",
        "Basta n = 100 termos. Repare como é lento: a convergência condicional costuma vir acompanhada de erro que cai devagar.",
      ],
      answer: "Condicionalmente convergente; 100 termos garantem erro < 0,1.",
      porque: { pergunta: "Por que olhar Σ |aₙ| se Leibniz já tinha dito que a série converge?", resposta: "Porque Leibniz não diz de que tipo é a convergência. Se Σ |aₙ| também converge, ela é absoluta. Aqui Σ 1/√n diverge: são os sinais alternados que seguram a soma, e é isso que condicional quer dizer." },
    },
  ],
  simulation: { id: "somas-parciais", prompt: "Preveja: a soma dos 10 000 primeiros termos da série harmônica passa de 10? Depois compare as cinco séries: quais encostam numa linha e quais sobem sem parar, mesmo devagar." },
  moreSimulations: [{ id: "teste-integral", prompt: "O teste da integral desenhado: os termos de Σ 1/nᵖ como retângulos e a curva 1/xᵖ. **Preveja** se Σ 1/n^1,1 tem teto; depois passe p por 1 e veja a faixa entre as duas integrais segurar a soma, ou subir sem parar." }],
  mindmap: {
    label: "Séries e testes",
    note: "Σ aₙ = limite das somas parciais sₙ.",
    children: [
      {
        label: "Séries prontas",
        note: "Têm resposta conhecida.",
        children: [
          { label: "Geométrica", note: "a/(1 − r) se |r| < 1." },
          { label: "p-série", note: "Converge só se p > 1." },
          { label: "Telescópica", note: "Cancelamentos em sₙ." },
        ],
      },
      { label: "n-ésimo termo", note: "aₙ ↛ 0 ⟹ diverge. Nunca prova convergência." },
      {
        label: "Termos positivos",
        note: "Provar ou refutar que sₙ é limitada.",
        children: [
          { label: "Integral", note: "f contínua, positiva, decrescente." },
          { label: "Comparação", note: "Direta ou no limite, com série conhecida." },
          { label: "Razão e raiz", note: "ρ < 1 converge; ρ = 1 inconclusivo." },
        ],
      },
      {
        label: "Alternadas",
        note: "Leibniz: uₙ decrescente e → 0.",
        children: [
          { label: "|S − sₙ| ≤ uₙ₊₁", note: "Erro menor que o 1º termo desprezado." },
          { label: "Absoluta × condicional", note: "Teste Σ |aₙ| para separar." },
        ],
      },
    ],
  },
  historia: {
    marcos: [
      { quando: "Por volta de 1350", titulo: "Oresme e a série que não para de crescer", texto: "Nicole Oresme, em Paris, prova que a série harmônica diverge. A ideia é agrupar os termos:\n$$\\tfrac{1}{3} + \\tfrac{1}{4} > \\tfrac{1}{2}, \\quad \\tfrac{1}{5} + \\cdots + \\tfrac{1}{8} > \\tfrac{1}{2}$$\nCada grupo passa de $\\frac{1}{2}$, e há infinitos grupos. Junto com uma série estudada por Richard Swineshead na mesma época, foi a primeira série infinita, fora a geométrica, a aparecer na matemática. O resultado caiu no esquecimento por três séculos." },
      { quando: "1650", titulo: "Mengoli redescobre e pergunta", texto: "Pietro Mengoli, em Bolonha, publica a *Novae quadraturae arithmeticae*. Prova de novo que a harmônica diverge, mostra que a harmônica com sinais alternados converge para $\\ln 2$ e soma os inversos dos números triangulares com uma soma telescópica. Deixa também uma pergunta sem resposta: quanto vale a soma dos inversos dos quadrados?" },
      { quando: "Século XVII", titulo: "O teste de Leibniz", texto: "Gottfried Leibniz cria o teste para séries alternadas: se os termos diminuem em valor absoluto e vão a zero, a série converge. É por isso que o teste ainda é chamado de critério de Leibniz. Ele só garante a convergência: há séries alternadas que convergem sem cumprir as condições." },
      { quando: "1734", titulo: "Euler resolve o problema da Basileia", texto: "A pergunta de Mengoli resistiu aos melhores matemáticos da época, inclusive aos Bernoulli, da Basileia. Leonhard Euler, também da Basileia, encontra a resposta, lida na Academia de São Petersburgo em dezembro de 1735:\n$$\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}$$\nUm $\\pi$ numa soma que não tem nenhum círculo. Euler ficou famoso de imediato, aos vinte e poucos anos." },
      { quando: "1821", titulo: "Cauchy organiza os testes", texto: "O teste da razão foi publicado primeiro por Jean le Rond d'Alembert, e por isso tem os dois nomes, teste de d'Alembert ou de Cauchy. No *Cours d'analyse*, Cauchy faz o primeiro estudo rigoroso de quando uma série converge. A partir daí, convergência deixa de ser palpite e passa a ser verificada com testes, que é o que este tópico ensina." },
    ],
    alegorias: [
      { titulo: "O gasto que encolhe e mesmo assim quebra", texto: "Imagine gastar $\\frac{1}{n}$ real no dia $n$: 1 real no primeiro dia, 50 centavos no segundo, 33 no terceiro. O gasto diário vai a zero. Mesmo assim o total não tem teto: em um ano você gastou cerca de 6,48 reais, e em um milhão de dias, cerca de 14,39. Cresce devagar, mas cresce para sempre. Termo indo a zero não basta para a série convergir.", ondeFalha: "dinheiro tem centavo. Na vida real, a partir do dia 201 o gasto arredondado vira zero e o total para. Na matemática o termo nunca chega a zero, e é justamente essa cauda infinita de quase nada que faz a soma divergir." },
      { titulo: "O teste da razão como uma dívida", texto: "Se cada termo é mais ou menos $r$ vezes o anterior, a série se comporta como uma geométrica de razão $r$. Com $r < 1$ é uma dívida que encolhe uma fração fixa por mês: o total pago é finito. Com $r > 1$ é juros sobre juros, e não para de crescer.", ondeFalha: "quando a razão tende a 1 o teste não decide nada. A harmônica $\\sum \\frac{1}{n}$ diverge e $\\sum \\frac{1}{n^2}$ converge, e nas duas a razão entre termos vizinhos tende a 1. Aí é preciso outro teste, como o da comparação ou o da integral." },
    ],
  },
  commonMistakes: [
    "Concluir que a série converge porque aₙ → 0. O teste do n-ésimo termo só prova divergência; a harmônica é o contraexemplo.",
    "Usar a/(1 − r) com o termo errado: a é o PRIMEIRO termo da série, que depende de onde o índice começa.",
    "Concluir \"converge\" com ρ = 1 nos testes da razão ou da raiz. ρ = 1 é inconclusivo: 1/n diverge e 1/n² converge, as duas com ρ = 1.",
    "Comparar na direção inútil: mostrar que aₙ é menor que uma divergente, ou maior que uma convergente, não decide nada.",
    "Dizer que o valor da integral é a soma da série no teste da integral: eles só têm o mesmo comportamento.",
  ],
  curiosities: [
    "Nicole Oresme provou a divergência da série harmônica por volta de 1350, com o argumento de agrupar termos em blocos maiores que 1/2. É a mesma prova usada até hoje.",
    "O problema da Basileia pedia a soma exata de Σ 1/n². Euler a resolveu em 1734: π²/6 ≈ 1,6449. Que π apareça numa soma de inversos de quadrados foi uma surpresa na época.",
    "Para Σ 1/n³ não se conhece fórmula fechada. Roger Apéry provou em 1978 que a soma, ζ(3) ≈ 1,2020569, é irracional. Com s₁₀ e o teste da integral, já se prende ζ(3) entre 1,20166 e 1,20253.",
    "Riemann mostrou que uma série condicionalmente convergente pode ser reordenada para somar qualquer número real, ou para divergir. A ordem dos termos importa; numa série absolutamente convergente, não.",
  ],
  applications: [
    {
      title: "Dízimas periódicas e engenharia financeira",
      text: "0,999… = 9/10 + 9/100 + … é uma geométrica com a = 0,9 e r = 0,1: soma 0,9/0,9 = 1, exatamente. O mesmo cálculo dá o valor presente de uma renda perpétua: receber R por período a uma taxa i vale R/(1 + i) + R/(1 + i)² + … = R/i, a fórmula usada para precificar perpetuidades e aluguéis de longo prazo.",
    },
    {
      title: "Quando parar um laço",
      text: "Um programa que soma uma série precisa de um critério de parada. Em séries alternadas, a estimativa |S − sₙ| ≤ uₙ₊₁ dá um critério garantido: pare quando o próximo termo for menor que a tolerância. Em séries de termos positivos, \"o termo ficou pequeno\" não basta. A harmônica tem termos minúsculos e soma infinita, e o critério correto vem do teste da integral.",
    },
    {
      title: "Análise de algoritmos",
      text: "O custo médio de vários algoritmos é uma série. Inserir em tabela hash, o quicksort e o problema do coletor de cupons envolvem a soma harmônica Hₙ = 1 + 1/2 + … + 1/n ≈ ln n + 0,5772. É daí que vem o fator log n em tantas complexidades.",
    },
  ],
  quiz: [
    {
      id: "series-e-testes-q1",
      kind: "num",
      nivel: 1,
      prompt: "Calcule Σₙ₌₀^∞ (3/4)ⁿ.",
      answer: 4,
      tolerance: 0.001,
      explanation:
        "Geométrica com primeiro termo 1 (para n = 0) e r = 3/4: 1/(1 − 3/4) = 4. Quem responde 3 usou a/(1 − r) com a = 3/4, como se a série começasse em n = 1. Quem responde 4/7 trocou 1 − r por 1 + r.",
    },
    {
      id: "series-e-testes-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "Se aₙ → 0, o que se pode concluir sobre Σ aₙ?",
      options: [
        "Converge.",
        "Converge para 0.",
        "Nada: pode convergir ou divergir.",
        "Diverge.",
      ],
      correct: 2,
      explanation:
        "aₙ → 0 é necessário, mas não suficiente. Σ 1/n² converge e Σ 1/n diverge, e as duas têm aₙ → 0. A primeira opção é o erro clássico de inverter o teste do n-ésimo termo. A segunda confunde o limite dos termos com a soma da série.",
    },
    {
      id: "series-e-testes-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "A série Σ 1/n^1,01:",
      options: [
        "diverge, porque é praticamente a harmônica",
        "o teste da integral não se aplica",
        "converge, pelo teste da razão",
        "converge, porque é uma p-série com p > 1",
      ],
      correct: 3,
      explanation:
        "p = 1,01 > 1: converge, ainda que muito devagar. A fronteira é exata: qualquer p acima de 1 basta. \"Praticamente a harmônica\" é intuição numérica, não prova. O teste da razão dá ρ = 1 e não decide nada. E o teste da integral se aplica, sim: é dele que sai o critério da p-série.",
    },
    {
      id: "series-e-testes-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "Aplicando o teste da razão a Σ 1/n², obtém-se ρ = 1. Conclusão:",
      options: [
        "A série converge, porque ρ ≤ 1.",
        "A série diverge, porque ρ não é menor que 1.",
        "O teste é inconclusivo; por outro critério (p-série, p = 2), a série converge.",
        "A série converge para 1.",
      ],
      correct: 2,
      explanation:
        "Com ρ = 1, o teste da razão não decide. Σ 1/n² converge e Σ 1/n diverge, as duas com ρ = 1. A primeira opção inventa uma regra com \"≤\". A segunda trata o inconclusivo como divergente. A quarta confunde ρ com a soma, que é π²/6.",
    },
    {
      id: "series-e-testes-q6",
      kind: "mcq",
      nivel: 2,
      prompt: "A série harmônica alternada Σ (−1)ⁿ⁺¹/n é:",
      options: [
        "absolutamente convergente",
        "condicionalmente convergente",
        "divergente, como a harmônica",
        "divergente, porque o sinal alterna",
      ],
      correct: 1,
      explanation:
        "Leibniz garante convergência: 1/n é positiva, decrescente e → 0. A soma é ln 2. Mas Σ |aₙ| = Σ 1/n diverge, então a convergência é condicional. A terceira opção esquece que os sinais alternados cancelam. A quarta confunde com (−1)ⁿ, cujos termos não vão a zero.",
    },
    {
      id: "series-e-testes-q9",
      kind: "num",
      nivel: 2,
      prompt: "Calcule Σₙ₌₀^∞ 2·(−1/3)ⁿ.",
      answer: 1.5,
      tolerance: 0.005,
      explanation: "Geométrica com a = 2 e r = −1/3, e |r| < 1: soma = a/(1 − r) = 2/(4/3) = 1,5. O erro comum é usar 1 + r no lugar de 1 − r e trocar o sinal de r duas vezes.",
    },
    {
      id: "series-e-testes-q4",
      kind: "num",
      nivel: 3,
      prompt: "Calcule Σₙ₌₁^∞ 1/((n+1)(n+2)).",
      answer: 0.5,
      tolerance: 0.01,
      explanation:
        "1/((n+1)(n+2)) = 1/(n+1) − 1/(n+2). Telescopando: sₙ = 1/2 − 1/(n+2) → 1/2. Quem responde 1 usou a telescópica de 1/(n(n+1)), que começa em 1/1, e não reparou que esta começa em 1/2.",
    },
    {
      id: "series-e-testes-q7",
      kind: "num",
      nivel: 3,
      prompt:
        "Para Σ (−1)ⁿ⁺¹/n², qual o menor número de termos n que, pela estimativa de Leibniz, garante erro menor que 0,001?",
      answer: 31,
      tolerance: 0.001,
      unit: "termos",
      explanation:
        "|S − sₙ| ≤ 1/(n+1)² < 0,001 exige (n+1)² > 1000, ou n + 1 ≥ 32 (31² = 961 não basta). Logo n = 31. Quem responde 32 confundiu n com n + 1: o erro é limitado pelo primeiro termo DESPREZADO, não pelo último somado.",
    },
    {
      id: "series-e-testes-q10",
      kind: "mcq",
      nivel: 3,
      prompt: "A série Σₙ₌₂^∞ 1/(n ln n):",
      options: [
        "converge, porque 1/(n ln n) < 1/n",
        "converge, porque o termo geral tende a 0",
        "diverge, pelo teste da integral: ∫ dx/(x ln x) = ln(ln x) → ∞",
        "diverge, pelo teste do termo geral",
      ],
      correct: 2,
      explanation: "A integral cresce como ln(ln x), devagar mas sem teto. O primeiro distrator compara na direção errada: ser menor que uma série divergente não prova nada. O segundo esquece que termo indo a 0 é necessário, não suficiente; o quarto, que o termo indo a 0 impede usar o teste do termo para divergir.",
    },
    {
      id: "series-e-testes-q14",
      kind: "num",
      nivel: 3,
      prompt: "Pelo teste da integral, Σₙ₌₁^∞ 1/n² ≤ 1 + ∫₁^∞ dx/x². Quanto vale essa cota superior?",
      answer: 2,
      tolerance: 0.005,
      explanation: "∫₁^∞ x⁻² dx = [−1/x]₁^∞ = 1, então a soma fica abaixo de 1 + 1 = 2. O valor exato é π²/6 ≈ 1,645, dentro da cota. Na simulação do teste da integral, é a linha tracejada com p = 2.",
    },
    {
      id: "series-e-testes-q8",
      kind: "mcq",
      nivel: 4,
      prompt:
        "Para decidir Σ (2n² + 3n)/√(5 + n⁵) pela comparação no limite, a melhor bₙ e a conclusão são:",
      options: [
        "bₙ = 1/n², e a série converge",
        "bₙ = 1/√n, e a série diverge",
        "bₙ = 1/n, e o teste é inconclusivo",
        "bₙ = n², e a série diverge",
      ],
      correct: 1,
      explanation:
        "Termos dominantes: 2n²/n^(5/2) = 2/√n. Então aₙ/bₙ → 2 ∈ (0, ∞), e as séries andam juntas: Σ 1/√n é uma p-série com p = 1/2 e diverge. A primeira opção olhou só o n² do numerador. A terceira escolheu bₙ sem calcular, e com bₙ = 1/n o limite seria ∞, que também mostraria divergência. A quarta compara com uma série cujos termos nem vão a zero.",
    },
    {
      id: "series-e-testes-q11",
      kind: "mcq",
      nivel: 4,
      prompt: "A série Σₙ₌₁^∞ (−1)ⁿ/√n:",
      options: [
        "converge absolutamente",
        "converge condicionalmente",
        "diverge, porque Σ 1/√n diverge",
        "diverge, pelo teste do termo geral",
      ],
      correct: 1,
      explanation: "Pelo teste de Leibniz ela converge: 1/√n decresce e vai a 0. Mas Σ 1/√n é uma série p com p = 1/2 ≤ 1 e diverge, então a convergência não é absoluta. O terceiro distrator confunde as duas séries: a dos módulos diverge, a original não.",
    },
    {
      id: "series-e-testes-q15",
      kind: "num",
      nivel: 4,
      prompt: "Somando só os N primeiros termos de Σ 1/n², o resto fica Rₙ ≤ ∫_N^∞ dx/x² = 1/N. Qual é o menor N que garante resto ≤ 0,01?",
      answer: 100,
      tolerance: 0.005,
      explanation: "1/N ≤ 0,01 quando N ≥ 100. A cota vem de pôr os termos que faltam como retângulos por baixo da curva 1/x², a partir de x = N. O resto real com N = 100 é cerca de 0,00995.",
    },
    {
      id: "series-e-testes-q12",
      kind: "num",
      nivel: 5,
      prompt: "Calcule Σₙ₌₁^∞ n²/2ⁿ.",
      answer: 6,
      tolerance: 0.005,
      explanation: "Parta de Σ xⁿ = 1/(1 − x). Derivando e multiplicando por x: Σ n xⁿ = x/(1 − x)². Repetindo: Σ n² xⁿ = x(1 + x)/(1 − x)³. Em x = 1/2: (1/2)(3/2)/(1/8) = 6.",
    },
    {
      id: "series-e-testes-q13",
      kind: "mcq",
      nivel: 5,
      prompt: "A harmônica alternada 1 − 1/2 + 1/3 − … soma ln 2. Reordenando os mesmos termos, a soma:",
      options: [
        "pode dar qualquer número real, porque a convergência é só condicional",
        "continua ln 2, desde que a nova ordem também alterne sinais",
        "continua ln 2: somar não depende da ordem",
        "passa a divergir em qualquer reordenação",
      ],
      correct: 0,
      explanation: "É o teorema de Riemann: uma série que converge só condicionalmente pode ser reordenada para somar qualquer valor, ou até divergir. \"A ordem não importa\" vale para somas finitas e para séries absolutamente convergentes. Um exemplo: 1 − 1/2 − 1/4 + 1/3 − 1/6 − 1/8 + … soma (ln 2)/2.",
    },
  ],
  problemIds: [],
};
