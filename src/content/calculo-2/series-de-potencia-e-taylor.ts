import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "series-de-potencia-e-taylor",
  title: "Séries de Potência e Séries de Taylor",
  summary:
    "Uma série de potência é um \"polinômio infinito\" que converge num intervalo; as séries de Taylor escrevem funções como eˣ, sen x e ln(1 + x) nessa forma, e o resto de Lagrange mede o erro ao truncar.",
  objectives: [
    "Calcular o raio de convergência de uma série de potência pelo teste da razão ou da raiz.",
    "Determinar o intervalo de convergência, testando os extremos separadamente.",
    "Derivar e integrar séries de potência termo a termo para obter novas séries.",
    "Escrever a série de Taylor ou de Maclaurin de uma função e reconhecer as séries principais.",
    "Estimar o erro de um polinômio de Taylor pelo resto de Lagrange ou por Leibniz.",
  ],
  prerequisites: ["series-e-testes"],
  antes: [
    { tema: "Série geométrica", lembrete: "1 + r + r² + … = 1/(1 − r) quando |r| < 1." },
    { tema: "Teste da razão", lembrete: "ρ = lim |aₙ₊₁/aₙ|: converge se ρ < 1, diverge se ρ > 1 e não decide se ρ = 1." },
    { tema: "Módulo como distância", lembrete: "|x − a| < R quer dizer x entre a − R e a + R." },
    { tema: "Derivadas de ordem n", lembrete: "f⁽ⁿ⁾ é a derivada feita n vezes. A de eˣ é sempre eˣ, e as do seno se repetem de quatro em quatro." },
  ],
  hook: {
    question:
      "Sua calculadora não tem uma tabela com o valor de e^0,5 nem de sen(0,2). Ela só sabe somar e multiplicar. Como ela calcula essas funções? E quantos termos precisa para acertar umas 6 casas?",
    answer:
      "Ela soma **polinômios de Taylor**, ou variantes deles. Com só 2 termos, sen(0,2) ≈ 0,2 − 0,2³/6 = 0,1986667, contra o valor real 0,1986693: erro de 2,7 × 10⁻⁶. Para eˣ perto de 0, eˣ ≈ 1 + x + x²/2 + x³/6 + … Com 4 termos, e^0,5 ≈ 1,6458, contra 1,6487: erro de 0,003. Mais termos dão mais casas, e o resto de Lagrange diz exatamente quantos termos bastam. Na prática, as bibliotecas reduzem o argumento para perto de 0 antes, para precisar de poucos termos.",
  },
  sections: [
    {
      title: "Séries de potência",
      body: `Uma **série de potência centrada em a** tem a forma

$$ \\sum_{n=0}^{\\infty} c_n (x-a)^n = c_0 + c_1(x-a) + c_2(x-a)^2 + \\cdots

Ela é uma função de x: para cada x, vira uma série numérica, que converge ou diverge. O exemplo mais importante:

$$ \\sum x^n = 1 + x + x^2 + \\cdots = \\dfrac{1}{1-x}, \\quad \\text{para } |x| < 1

Isso é a geométrica com r = x. Fora de |x| < 1 a série diverge, mesmo que 1/(1 − x) exista, por exemplo em x = 2. **A série e a função só coincidem dentro do intervalo de convergência.**`,
      pausa: { pergunta: "1/(1 − x) vale −1 em x = 2. A série 1 + x + x² + … também dá −1 ali?", resposta: "Não: vira 1 + 2 + 4 + …, que vai ao infinito. A fórmula existe em x = 2, mas a série só é igual a ela quando |x| < 1." },
    },
    {
      title: "Raio e intervalo de convergência",
      body: `Toda série de potência cai em um de três casos:

1. converge só em x = a (R = 0);
2. converge para todo x (R = ∞);
3. existe R > 0: converge **absolutamente** em |x − a| < R e diverge em |x − a| > R.

R é o **raio de convergência**. Para calculá-lo, aplique o teste da razão (ou da raiz) ao valor absoluto do termo geral, tratando x como fixo:

$$ \\lim \\left| \\dfrac{c_{n+1}(x-a)^{n+1}}{c_n (x-a)^n} \\right| = |x-a| \\cdot \\lim \\left| \\dfrac{c_{n+1}}{c_n} \\right| < 1

Equivalentemente, R = lim |cₙ/cₙ₊₁|, quando o limite existe.

**Os extremos x = a ± R ficam de fora da conclusão.** Neles o teste dá ρ = 1, que é inconclusivo, e cada extremo precisa ser testado à parte, substituindo x e usando os testes do tópico anterior. Por isso o intervalo pode ser (·,·), [·,·), (·,·] ou [·,·].

Ex.: Σ xⁿ/n tem R = 1. Em x = 1 vira a harmônica, que diverge; em x = −1 vira a harmônica alternada, que converge. Intervalo: [−1, 1).`,
      pausa: { pergunta: "Uma série centrada em 5 converge em x = 8. Ela converge em x = 3?", resposta: "Sim. Se converge a 3 de distância do centro, o raio é pelo menos 3, e x = 3 está a 2 de distância. Já em x = 2, também a 3 de distância, não dá para garantir: pode ser o outro extremo." },
    },
    {
      title: "Derivar e integrar termo a termo",
      body: `Dentro do raio de convergência, uma série de potência pode ser derivada e integrada **termo a termo**, como se fosse um polinômio. O **raio não muda**; o comportamento nos extremos pode mudar.

Partindo de 1/(1 − x) = Σ xⁿ (|x| < 1):

- **Derivando:** 1/(1 − x)² = Σₙ₌₁ n xⁿ⁻¹ = 1 + 2x + 3x² + …
- **Trocando x por −x e integrando:** ln(1 + x) = x − x²/2 + x³/3 − …, válida em (−1, 1]. O extremo x = 1 entra por Leibniz e dá ln 2 = 1 − 1/2 + 1/3 − …
- **Trocando x por −x² e integrando:** arctan x = x − x³/3 + x⁵/5 − …, válida em [−1, 1]. Em x = 1: π/4 = 1 − 1/3 + 1/5 − …

Substituições (x → −x, x → x², x → 2x) e produtos por potências de x geram séries novas sem derivar nada de novo.`,
    },
    {
      title: "Séries de Taylor e de Maclaurin",
      body: `Se f tem derivadas de todas as ordens em a, sua **série de Taylor** em a é

$$ \\sum_{n=0}^{\\infty} \\dfrac{f^{(n)}(a)}{n!}\\,(x-a)^n

Com a = 0, chama-se **série de Maclaurin**. A ideia: o coeficiente cₙ = f⁽ⁿ⁾(a)/n! é o único que faz a série ter, em a, o mesmo valor e as mesmas derivadas de f.

As séries que valem a pena memorizar:

- eˣ = Σ xⁿ/n! = 1 + x + x²/2! + x³/3! + …   (todo x)
- sen x = Σ (−1)ⁿ x²ⁿ⁺¹/(2n+1)! = x − x³/3! + x⁵/5! − …   (todo x)
- cos x = Σ (−1)ⁿ x²ⁿ/(2n)! = 1 − x²/2! + x⁴/4! − …   (todo x)
- 1/(1 − x) = Σ xⁿ   (|x| < 1)
- ln(1 + x) = Σₙ₌₁ (−1)ⁿ⁻¹ xⁿ/n   (−1 < x ≤ 1)
- arctan x = Σ (−1)ⁿ x²ⁿ⁺¹/(2n+1)   (|x| ≤ 1)
- (1 + x)ᵏ = Σ C(k, n) xⁿ, a binomial, com C(k, n) = k(k−1)…(k−n+1)/n!   (|x| < 1)

> Paridade ajuda a conferir: sen x é ímpar e só tem potências ímpares; cos x é par e só tem pares.`,
      pausa: { pergunta: "Sem fazer conta: a série de Maclaurin de sen x pode ter um termo em x²?", resposta: "Não. O seno é ímpar, sen(−x) = −sen x, e um termo em x² não troca de sinal quando x troca. Por isso só aparecem potências ímpares." },
    },
    {
      title: "Polinômio de Taylor e o erro",
      body: `O **polinômio de Taylor de grau n** é a soma truncada:

$$ P_n(x) = \\sum_{k=0}^{n} \\dfrac{f^{(k)}(a)}{k!}\\,(x-a)^k

O resto Rₙ(x) = f(x) − Pₙ(x) tem a **forma de Lagrange**: existe c entre a e x tal que

$$ R_n(x) = \\dfrac{f^{(n+1)}(c)}{(n+1)!}\\,(x-a)^{n+1}

Como c é desconhecido, o que se usa é a **cota**: se |f⁽ⁿ⁺¹⁾| ≤ M entre a e x,

$$ |R_n(x)| \\le M\\,\\dfrac{|x-a|^{n+1}}{(n+1)!}

A série de Taylor converge para f exatamente quando Rₙ(x) → 0. Para eˣ, sen x e cos x isso acontece para todo x, porque o (n+1)! do denominador vence qualquer potência.

Se a série truncada for **alternada** (sen x, cos x, ln(1 + x) e arctan x com x > 0), a cota de Leibniz costuma ser mais simples: o erro é menor que o primeiro termo desprezado.`,
    },
  ],
  workedExamples: [
    {
      statement: "Determine o raio e o intervalo de convergência de Σₙ₌₁^∞ (x − 2)ⁿ/(n·3ⁿ).",
      steps: [
        "Teste da razão no valor absoluto: |aₙ₊₁/aₙ| = |x − 2|ⁿ⁺¹/((n+1)3ⁿ⁺¹) · n·3ⁿ/|x − 2|ⁿ = |x − 2|/3 · n/(n+1).",
        "Quando n → ∞, n/(n+1) → 1, então ρ = |x − 2|/3.",
        "Converge se |x − 2|/3 < 1, ou seja, |x − 2| < 3. Raio R = 3, e o intervalo aberto é (−1, 5).",
        "Extremo x = 5: (3)ⁿ/(n·3ⁿ) = 1/n. É a harmônica, que diverge.",
        "Extremo x = −1: (−3)ⁿ/(n·3ⁿ) = (−1)ⁿ/n. É a harmônica alternada, que converge por Leibniz.",
        "Junte tudo: o extremo esquerdo entra, o direito não.",
      ],
      answer: "R = 3; intervalo de convergência [−1, 5).",
      porque: { pergunta: "Por que os dois extremos foram testados separados do resto?", resposta: "Porque neles o teste da razão dá ρ = 1 e não decide nada. Cada extremo vira uma série numérica própria e pede outro teste: em x = 5 aparece a harmônica, que diverge, e em x = −1, a harmônica alternada, que converge." },
    },
    {
      statement:
        "Use o polinômio de Maclaurin de grau 3 de eˣ para aproximar e^0,5 e dê uma cota para o erro.",
      steps: [
        "Todas as derivadas de eˣ são eˣ, e valem 1 em 0. Então P₃(x) = 1 + x + x²/2 + x³/6.",
        "P₃(0,5) = 1 + 0,5 + 0,125 + 0,0208333 = 1,6458333.",
        "Resto de Lagrange: R₃(0,5) = e^c/4! · 0,5⁴, com c entre 0 e 0,5.",
        "Cota para a derivada: e^c ≤ e^0,5 < e < 3. Com a cota mais justa e^0,5 < 2 (porque e < 4), M = 2.",
        "|R₃| ≤ 2 · 0,0625/24 = 0,0052.",
        "Conferência: e^0,5 = 1,6487213, e o erro real é 0,0029, de fato abaixo de 0,0052. Ele é positivo, como o resto prevê, já que f⁽⁴⁾ > 0.",
      ],
      answer: "e^0,5 ≈ 1,6458, com erro de no máximo ≈ 0,0052 (erro real ≈ 0,0029).",
      porque: { pergunta: "Por que foi preciso uma cota para e^c, se c está entre 0 e 0,5?", resposta: "Porque ninguém sabe qual é o c, só que ele existe. Trocando e^c pelo maior valor possível no intervalo, que é menor que 2, o erro calculado fica com folga: o verdadeiro é com certeza menor." },
    },
  ],
  simulation: { id: "taylor-raio", prompt: "Preveja: para 1/(1 + x²), subir o grau melhora a aproximação em x = 1,5? Depois compare com sen x e eˣ, que convergem na reta toda, e com ln(1 + x)." },
  moreSimulations: [{ id: "intervalo-convergencia", prompt: "O intervalo de convergência na reta e as somas parciais no x escolhido. **Preveja** se Σ xⁿ/n converge em x = −1 e em x = 1; depois teste os extremos das outras séries e um x um pouco fora do raio." }],
  mindmap: {
    label: "Potência e Taylor",
    note: "Funções escritas como polinômios infinitos.",
    children: [
      {
        label: "Σ cₙ(x − a)ⁿ",
        note: "Série de potência centrada em a.",
        children: [
          { label: "Raio R", note: "Pela razão: |x − a|·lim|cₙ₊₁/cₙ| < 1." },
          { label: "Testar extremos", note: "Em x = a ± R o teste não decide." },
          { label: "Derivar e integrar", note: "Termo a termo, mesmo R." },
        ],
      },
      {
        label: "Taylor / Maclaurin",
        note: "cₙ = f⁽ⁿ⁾(a)/n!; Maclaurin é a = 0.",
        children: [
          { label: "eˣ, sen x, cos x", note: "Convergem para todo x." },
          { label: "1/(1−x), ln(1+x)", note: "Raio 1; cuidado com os extremos." },
          { label: "arctan x, binomial", note: "Saem de integrar ou de (1 + x)ᵏ." },
        ],
      },
      {
        label: "Erro",
        note: "Quanto falta ao truncar em grau n.",
        children: [
          { label: "Resto de Lagrange", note: "f⁽ⁿ⁺¹⁾(c)/(n+1)!·(x−a)ⁿ⁺¹." },
          { label: "Cota de Leibniz", note: "Se alternada: 1º termo desprezado." },
        ],
      },
    ],
  },
  historia: {
    marcos: [
      { quando: "Por volta de 1400", titulo: "Madhava, em Kerala", texto: "Madhava de Sangamagrama, no sul da Índia, encontra as séries que hoje chamamos de Maclaurin para $\\operatorname{sen} x$, $\\cos x$ e $\\arctan x$, mais de duzentos anos antes de elas serem redescobertas na Europa. O que se sabe dele chegou por obras escritas pelos seus seguidores da escola de Kerala." },
      { quando: "1671", titulo: "Gregory descobre e não publica", texto: "Em fevereiro de 1671, o escocês James Gregory descobre o que hoje se chama série de Taylor e descreve o resultado numa carta ao matemático John Collins. Não publica. Gregory também redescobre a série do arco tangente que Madhava já conhecia." },
      { quando: "1715", titulo: "Taylor publica", texto: "Brook Taylor, secretário da Royal Society, publica o *Methodus incrementorum directa et inversa*. O livro traz a série que leva o nome dele:\n$$f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x - a)^n$$\nO nome ficou com quem publicou, não com quem descobriu primeiro." },
      { quando: "1742", titulo: "Maclaurin e o caso em zero", texto: "Colin Maclaurin publica o *Treatise of fluxions*, em dois volumes, a primeira exposição sistemática dos métodos de Newton. Ali ele usa o caso especial da série de Taylor centrada em $a = 0$, que hoje leva o nome dele. Ele mesmo reconhecia a contribuição de Taylor." },
      { quando: "1797", titulo: "Lagrange quer um cálculo feito de séries", texto: "Joseph-Louis Lagrange publica a *Théorie des fonctions analytiques*. O objetivo declarado era dar os princípios do cálculo livres de qualquer consideração de infinitésimos, usando séries de potências. Ele deu pouca atenção à convergência, e o projeto não se sustentou. Ficou o nome: a forma do resto que mede o erro do polinômio de Taylor se chama resto de Lagrange." },
    ],
    alegorias: [
      { titulo: "Prever o caminho do carro", texto: "Sabendo só onde um carro está agora, você chuta que daqui a pouco ele estará no mesmo lugar: é o termo de grau 0. Sabendo a velocidade, o chute melhora: grau 1. Sabendo a aceleração, melhora de novo: grau 2. O polinômio de Taylor faz isso com as derivadas num único ponto, e cada derivada a mais corrige a previsão.", ondeFalha: "quanto mais longe do ponto, pior a previsão, e às vezes ela nunca acerta: a série de $\\frac{1}{1+x^2}$ em torno de 0 só converge para $|x| < 1$, mesmo a função sendo tranquila na reta toda. E há funções, como $e^{-1/x^2}$ com valor 0 em $x = 0$, que têm todas as derivadas iguais a zero ali sem serem a função zero." },
      { titulo: "O imitador que aprende uma coisa por vez", texto: "Pense num imitador tentando copiar uma pessoa. Primeiro acerta a altura, depois a postura, depois o jeito de andar. Cada termo novo do polinômio de Taylor copia mais uma característica da função no ponto $a$: valor, inclinação, curvatura e assim por diante.", ondeFalha: "o imitador copia só o que vê de perto. Duas funções diferentes podem ter o mesmo valor e as mesmas primeiras derivadas em $a$ e ser bem diferentes longe dali; o resto de Lagrange é o que diz quanto a cópia pode errar." },
    ],
  },
  commonMistakes: [
    "Esquecer de testar os extremos x = a ± R: o teste da razão dá ρ = 1 neles e não decide nada.",
    "Usar a série fora do intervalo: 1/(1 − x) existe em x = 2, mas Σ 2ⁿ diverge.",
    "Esquecer o n! no coeficiente: o termo de Taylor é f⁽ⁿ⁾(a)/n! · (x − a)ⁿ, não f⁽ⁿ⁾(a)·(x − a)ⁿ.",
    "Achar que derivar ou integrar muda o raio. O raio fica o mesmo; só os extremos podem ganhar ou perder convergência.",
    "Na cota de Lagrange, avaliar f⁽ⁿ⁺¹⁾ em a em vez de limitá-la no intervalo inteiro entre a e x.",
  ],
  curiosities: [
    "A série arctan x = x − x³/3 + x⁵/5 − … já era conhecida na Índia no século XIV, pela escola de Kerala atribuída a Madhava, cerca de 300 anos antes de Gregory e Leibniz. Com x = 1 ela dá π/4.",
    "Brook Taylor publicou a fórmula geral em 1715, no Methodus Incrementorum. Colin Maclaurin usou bastante o caso a = 0 no Treatise of Fluxions, de 1742, e o nome dele ficou no caso particular.",
    "A série de π/4 = 1 − 1/3 + 1/5 − … converge devagar demais para uso prático: pela cota de Leibniz, 10 casas exigiriam bilhões de termos. Por isso os cálculos de π usam arctan de argumentos pequenos, como a fórmula de Machin, π/4 = 4 arctan(1/5) − arctan(1/239), de 1706.",
    "A aproximação sen θ ≈ θ, usada no pêndulo simples, é o polinômio de Maclaurin de grau 1. A 10° (0,1745 rad), o erro relativo é de cerca de 0,5 %.",
  ],
  applications: [
    {
      title: "Bibliotecas de funções matemáticas",
      text: "Funções como exp, sin e log em C ou em Python são calculadas com polinômios. Primeiro reduzem o argumento a um intervalo pequeno em torno de 0, por exemplo eˣ = 2ᵏ·e^r com |r| ≤ ln2/2. Depois avaliam um polinômio curto, de Taylor ou de uma aproximação melhor (minimax). O resto de Lagrange explica por que reduzir o argumento economiza tantos termos.",
    },
    {
      title: "Linearização em engenharia",
      text: "Quase toda \"aproximação para pequenas variações\" é um polinômio de Taylor de grau 1 ou 2: sen θ ≈ θ no pêndulo, (1 + x)ⁿ ≈ 1 + nx em dilatação térmica e juros, e a energia cinética relativística, que se reduz a ½mv² quando v ≪ c. O termo seguinte da série diz quando a aproximação deixa de valer.",
    },
    {
      title: "Integrais sem primitiva elementar",
      text: "∫ e^(−x²) dx, que aparece na distribuição normal, não tem primitiva elementar. Mas e^(−x²) = 1 − x² + x⁴/2 − …, e integrando termo a termo de 0 a 0,5 sai 0,5 − 0,04167 + 0,003125 − … ≈ 0,4615, contra o valor exato 0,46128. É assim que se tabelou a função erro antes dos computadores.",
    },
  ],
  quiz: [
    {
      id: "series-de-potencia-e-taylor-q1",
      kind: "num",
      nivel: 1,
      prompt: "Qual é o raio de convergência de Σ xⁿ/5ⁿ?",
      answer: 5,
      tolerance: 0.001,
      explanation:
        "É a geométrica com razão x/5, que converge quando |x/5| < 1, ou seja, |x| < 5. Logo R = 5. Quem responde 1/5 inverteu: o raio vem de lim |cₙ/cₙ₊₁|, não de lim |cₙ₊₁/cₙ|.",
    },
    {
      id: "series-de-potencia-e-taylor-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "O raio de convergência de Σ xⁿ/n! é:",
      options: ["0", "1", "e", "∞"],
      correct: 3,
      explanation:
        "Pela razão: |x|/(n+1) → 0 < 1 para todo x, logo R = ∞. É a série de eˣ, que vale em toda a reta. Quem responde 1 decorou o raio da geométrica. Quem responde e confundiu a soma (em x = 1) com o raio. Quem responde 0 achou que o fatorial atrapalha, quando na verdade é ele que garante a convergência.",
    },
    {
      id: "series-de-potencia-e-taylor-q4",
      kind: "num",
      nivel: 2,
      prompt:
        "Na série de Maclaurin de cos x, o termo em x⁴ é x⁴/k. Qual é o valor de k?",
      answer: 24,
      tolerance: 0.001,
      explanation:
        "cos x = 1 − x²/2! + x⁴/4! − … e 4! = 24, com sinal positivo. Quem responde 4 esqueceu o fatorial. Quem responde 12 usou 4·3 = 12, um fatorial pela metade.",
    },
    {
      id: "series-de-potencia-e-taylor-q5",
      kind: "num",
      nivel: 2,
      prompt: "Para f(x) = e^(2x), quanto vale f⁽⁵⁾(0)?",
      answer: 32,
      tolerance: 0.001,
      explanation:
        "Cada derivada multiplica por 2: f⁽ⁿ⁾(x) = 2ⁿe^(2x), então f⁽⁵⁾(0) = 2⁵ = 32. Pela série, e^(2x) = Σ (2x)ⁿ/n!: o coeficiente de x⁵ é 32/5!, e f⁽⁵⁾(0) = coeficiente × 5! = 32. Quem responde 32/120 parou no coeficiente e não multiplicou de volta por 5!.",
    },
    {
      id: "series-de-potencia-e-taylor-q7",
      kind: "num",
      nivel: 2,
      prompt: "Use sen x ≈ x − x³/6 para aproximar sen(0,2).",
      answer: 0.198667,
      alternativas: ["1/5 − 1/750", "1/5 + 1/750", "1/5 − 1/125", "1/5"],
      tolerance: 0.00002,
      explanation:
        "0,2 = 1/5 e 0,2³/6 = 0,008/6 = 1/750, então sen(0,2) ≈ 1/5 − 1/750. Pela cota de Leibniz, o erro é menor que o próximo termo, 0,2⁵/120 ≈ 2,7 × 10⁻⁶. Quem responde 1/5 parou no grau 1, quem soma 1/750 errou o sinal alternado, e quem tira 1/125 esqueceu de dividir por 6.",
    },
    {
      id: "series-de-potencia-e-taylor-q8",
      kind: "mcq",
      nivel: 2,
      prompt: "No resto de Lagrange Rₙ(x) = f⁽ⁿ⁺¹⁾(c)/(n+1)! · (x − a)ⁿ⁺¹, o número c é:",
      options: [
        "igual ao centro a",
        "algum ponto entre a e x, em geral desconhecido; por isso se usa uma cota M para |f⁽ⁿ⁺¹⁾|",
        "igual a x",
        "o ponto onde f⁽ⁿ⁺¹⁾ vale zero",
      ],
      correct: 1,
      explanation:
        "O teorema só garante que c existe entre a e x, como no teorema do valor médio. Na prática ninguém calcula c: limita-se |f⁽ⁿ⁺¹⁾| por M no intervalo inteiro. Usar c = a é o erro mais comum, e subestima o erro quando a derivada cresce entre a e x, como em eˣ.",
    },
    {
      id: "series-de-potencia-e-taylor-q9",
      kind: "num",
      nivel: 2,
      prompt: "Qual é o raio de convergência de Σₙ₌₁^∞ (x − 1)ⁿ/(n·4ⁿ)?",
      answer: 4,
      tolerance: 0.005,
      explanation: "Teste da razão: |aₙ₊₁/aₙ| = |x − 1|·n/(4(n + 1)) → |x − 1|/4. Converge para |x − 1| < 4: raio 4. O centro 1 não muda o raio, só onde o intervalo fica.",
    },
    {
      id: "series-de-potencia-e-taylor-q3",
      kind: "mcq",
      nivel: 3,
      prompt: "O intervalo de convergência de Σₙ₌₁ xⁿ/n é:",
      options: ["(−1, 1)", "(−1, 1]", "[−1, 1)", "[−1, 1]"],
      correct: 2,
      explanation:
        "R = 1. Em x = 1 vira a harmônica, que diverge. Em x = −1 vira Σ (−1)ⁿ/n, que converge por Leibniz. Então o intervalo é [−1, 1). A opção (−1, 1) esqueceu de testar os extremos. (−1, 1] é o intervalo de ln(1 + x), que é parecido mas troca os sinais.",
    },
    {
      id: "series-de-potencia-e-taylor-q6",
      kind: "mcq",
      nivel: 3,
      prompt: "Derivando termo a termo 1/(1 − x) = Σₙ₌₀ xⁿ (|x| < 1), obtém-se:",
      options: [
        "1/(1 − x)² = Σₙ₌₁ n xⁿ⁻¹, com raio 1",
        "1/(1 − x)² = Σₙ₌₁ n xⁿ⁻¹, com raio 1/2",
        "ln(1 − x) = Σ xⁿ⁺¹/(n+1)",
        "1/(1 − x)² = Σ xⁿ⁻¹, com raio 1",
      ],
      correct: 0,
      explanation:
        "A derivada de xⁿ é n xⁿ⁻¹, e a de 1/(1 − x) é 1/(1 − x)². O raio continua 1, porque derivar não muda o raio. A segunda opção inventa que o raio encolhe. A terceira é integração, e ainda com o sinal errado, já que −ln(1 − x) = Σ xⁿ⁺¹/(n+1). A quarta esqueceu o fator n da regra da potência.",
    },
    {
      id: "series-de-potencia-e-taylor-q10",
      kind: "mcq",
      nivel: 3,
      prompt: "Qual é a série de Maclaurin de 1/(1 + x)?",
      options: [
        "Σ xⁿ, para |x| < 1",
        "Σ (−1)ⁿ xⁿ, para |x| < 1",
        "Σ (−1)ⁿ xⁿ, para todo x real",
        "Σ (−1)ⁿ xⁿ⁺¹/(n + 1), para |x| < 1",
      ],
      correct: 1,
      explanation: "Troque x por −x na geométrica 1/(1 − x) = Σ xⁿ. O primeiro distrator esquece o sinal; o terceiro esquece que a geométrica só converge com |x| < 1; o quarto é a série de ln(1 + x), a integral de 1/(1 + x).",
    },
    {
      id: "series-de-potencia-e-taylor-q14",
      kind: "num",
      nivel: 3,
      prompt: "Use a série de eˣ para calcular Σₙ₌₀^∞ 2ⁿ/n!.",
      answer: 7.38906,
      alternativas: ["e²", "e² − 1", "2e", "e"],
      tolerance: 0.001,
      explanation: "eˣ = Σ xⁿ/n! para todo x real; com x = 2, a soma é e². Se ela começasse em n = 1, faltaria o primeiro termo, que vale 1, e daria e² − 1.",
    },
    {
      id: "series-de-potencia-e-taylor-q12",
      kind: "num",
      nivel: 4,
      prompt: "π = 4·(1 − 1/3 + 1/5 − …). Pela estimativa de Leibniz, quantos termos são precisos para garantir π com erro menor que 10⁻²?",
      answer: 200,
      tolerance: 0.001,
      explanation: "O erro depois de N termos é no máximo o primeiro termo desprezado, já multiplicado por 4: 4/(2N + 1). Pedir 4/(2N + 1) < 0,01 dá 2N + 1 > 400, ou seja, N ≥ 200. A série converge, mas devagar demais para ser útil.",
      unit: "termos",
    },
    {
      id: "series-de-potencia-e-taylor-q15",
      kind: "num",
      nivel: 4,
      prompt: "Derivando Σ xⁿ = 1/(1 − x) e multiplicando por x, obtém-se Σₙ₌₁ n·xⁿ = x/(1 − x)² para |x| < 1. Quanto vale Σₙ₌₁^∞ n/2ⁿ?",
      answer: 2,
      tolerance: 0.005,
      explanation: "Com x = 1/2, dentro do raio 1: (1/2)/(1/2)² = 2. Derivar termo a termo não muda o raio de convergência.",
    },
    {
      id: "series-de-potencia-e-taylor-q11",
      kind: "num",
      nivel: 5,
      prompt: "Para f(x) = x·sen(x²), quanto vale f⁽⁷⁾(0), a sétima derivada na origem?",
      answer: -840,
      tolerance: 0.005,
      explanation: "Não derive sete vezes: use a série. sen u = u − u³/6 + …, então x·sen(x²) = x³ − x⁷/6 + … O coeficiente de x⁷ é f⁽⁷⁾(0)/7!, logo f⁽⁷⁾(0) = −7!/6 = −840.",
    },
    {
      id: "series-de-potencia-e-taylor-q13",
      kind: "mcq",
      nivel: 5,
      prompt: "f(x) = e^(−1/x²), com f(0) = 0, tem todas as derivadas iguais a zero em x = 0. O que isso mostra?",
      options: [
        "que f é a função zero",
        "que a série de Maclaurin de f diverge para todo x ≠ 0",
        "que ser infinitamente derivável não basta: a série converge em toda parte, mas para 0, não para f",
        "que o raio de convergência da série é 0",
      ],
      correct: 2,
      explanation: "A série de Maclaurin de f é 0 + 0x + 0x² + …, que converge para a função zero. Como f(x) > 0 para x ≠ 0, a série não representa f em lugar nenhum fora da origem. Ter todas as derivadas não garante que a função seja igual à sua série de Taylor.",
    },
  ],
  problemIds: [],
};
