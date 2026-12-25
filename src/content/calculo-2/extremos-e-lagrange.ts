import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "extremos-e-lagrange",
  title: "Máximos, mínimos, pontos de sela e multiplicadores de Lagrange",
  summary:
    "Extremos locais aparecem onde o gradiente zera, e o teste da segunda derivada (D = f_xx f_yy − f_xy²) separa máximo, mínimo e sela; com restrição g = k, o extremo está onde ∇f é paralelo a ∇g; e a fórmula de Taylor em duas variáveis explica por que o teste funciona.",
  objectives: [
    "Achar os pontos críticos de f(x, y) resolvendo ∇f = 0.",
    "Classificar cada ponto crítico com o teste da segunda derivada.",
    "Achar extremos absolutos numa região fechada e limitada (interior + fronteira).",
    "Resolver problemas com restrição pelo método dos multiplicadores de Lagrange.",
    "Escrever o polinômio de Taylor de 2ª ordem de f(x, y) num ponto.",
  ],
  prerequisites: ["gradiente-e-plano-tangente"],
  antes: [
    { tema: "Máximo e mínimo em uma variável", lembrete: "Num extremo dentro do intervalo, f′ = 0. Se f″ > 0 ali, é mínimo; se f″ < 0, é máximo." },
    { tema: "Gradiente", lembrete: "∇f = (f_x, f_y) aponta para onde f mais cresce e é perpendicular à curva de nível." },
    { tema: "Sistema de equações", lembrete: "Fatore antes de dividir: de x·(y − 1) = 0 saem dois casos, x = 0 ou y = 1." },
    { tema: "Segundas derivadas", lembrete: "f_xx, f_yy e a mista f_xy, que dá o mesmo nas duas ordens." },
  ],
  hook: {
    question:
      "Na origem, f(x, y) = x² − y² tem f_x = f_y = 0, ou seja, plano tangente horizontal. É máximo, mínimo ou nenhum dos dois? Ande pelo eixo x e depois pelo eixo y e veja o que acontece com f.",
    answer:
      "Pelo eixo x, f = x² ≥ 0: a origem parece um **mínimo**. Pelo eixo y, f = −y² ≤ 0: parece um **máximo**. Não é nenhum dos dois: é um **ponto de sela**, o formato de uma sela de cavalo ou de um salgadinho Pringles. Gradiente zero não basta para ter extremo, e é para isso que existe o teste da segunda derivada.",
  },
  sections: [
    {
      title: "Pontos críticos",
      body: `Se f tem máximo ou mínimo local em (a, b) e as parciais existem ali, então

$$ \\nabla f(a,b) = \\mathbf{0} \\quad\\Longleftrightarrow\\quad f_x(a,b) = 0 \\;\\text{ e }\\; f_y(a,b) = 0

Pontos onde isso acontece (ou onde alguma parcial não existe) são os **pontos críticos**. Todo extremo local interior é crítico, mas nem todo crítico é extremo: o ponto de sela também tem gradiente zero.

Para achá-los, resolva o **sistema** f_x = 0, f_y = 0. Fatore sempre que puder e não divida por uma variável que pode ser zero: dividir perde soluções.`,
      pausa: { pergunta: "O sistema é xy = 0 e x² + y = 4. Quem divide a primeira equação por y perde alguma solução?", resposta: "Perde. Dividir por y supõe y ≠ 0 e deixa só x = 0, que dá o ponto (0, 4). O caso y = 0 dá x² = 4, e os pontos (2, 0) e (−2, 0) somem." },
    },
    {
      title: "Teste da segunda derivada",
      body: `No ponto crítico (a, b), calcule o **discriminante** (determinante da Hessiana):

$$ D = f_{xx}(a,b)\\,f_{yy}(a,b) - \\left[f_{xy}(a,b)\\right]^2

- D > 0 e f_xx > 0: **mínimo local**;
- D > 0 e f_xx < 0: **máximo local**;
- D < 0: **ponto de sela**;
- D = 0: o teste **não decide** (analise f perto do ponto).

Por que funciona: perto de um ponto crítico, o termo de 1ª ordem de Taylor some e f − f(a, b) ≈ ½(f_xx Δx² + 2f_xy ΔxΔy + f_yy Δy²). Essa forma quadrática tem sinal fixo quando D > 0 (o sinal de f_xx) e muda de sinal quando D < 0.`,
      pausa: { pergunta: "O teste olha D e o sinal de f_xx. Se você olhasse f_yy no lugar de f_xx, a conclusão mudaria?", resposta: "Não. Quando D = f_xx·f_yy − f_xy² é positivo, o produto f_xx·f_yy também é, e os dois têm o mesmo sinal. Dá para conferir com qualquer um." },
    },
    {
      title: "Extremos absolutos em região fechada e limitada",
      body: `Teorema do valor extremo: f contínua numa região **fechada e limitada** atinge máximo e mínimo absolutos. Roteiro:

1. Ache os pontos críticos **no interior** e calcule f neles.
2. Ache os extremos de f **na fronteira**: parametrize cada pedaço (vira um problema de uma variável) ou use Lagrange.
3. Inclua os **cantos** da fronteira, se houver.
4. Compare todos os valores: o maior é o máximo absoluto; o menor, o mínimo.

Aqui não se usa o teste da segunda derivada: basta comparar valores.`,
    },
    {
      title: "Multiplicadores de Lagrange",
      body: `Problema: extremos de f(x, y) sujeito a g(x, y) = k.

No ponto ótimo, a curva de nível de f **tangencia** a restrição. Curvas tangentes têm normais paralelas, então:

$$ \\nabla f = \\lambda\\,\\nabla g, \\qquad g(x,y) = k

São três equações (f_x = λg_x, f_y = λg_y, g = k) e três incógnitas (x, y, λ). Resolva, calcule f em cada solução e compare: o maior valor é o máximo e o menor, o mínimo (se a restrição for uma curva fechada e limitada).

Em três variáveis, é o mesmo com uma equação a mais. Com duas restrições, g = k e h = c:

$$ \\nabla f = \\lambda\\,\\nabla g + \\mu\\,\\nabla h

> λ tem significado: é a taxa de variação do valor ótimo de f quando k aumenta, dM/dk.`,
      pausa: { pergunta: "Em f = xy sobre x² + y² = 8, por que as soluções vêm em pares, como (2, 2) e (−2, −2)?", resposta: "Porque nem f nem a restrição mudam quando se troca (x, y) por (−x, −y). Toda solução tem uma irmã do outro lado da origem, com o mesmo valor de f." },
    },
    {
      title: "Fórmula de Taylor em duas variáveis",
      body: `A aproximação de 2ª ordem de f perto de (a, b), com Δx = x − a e Δy = y − b:

$$ f \\approx f + f_x\\Delta x + f_y\\Delta y + \\tfrac{1}{2}\\left(f_{xx}\\Delta x^2 + 2f_{xy}\\Delta x\\Delta y + f_{yy}\\Delta y^2\\right)

com todas as derivadas calculadas em (a, b). Os dois primeiros termos são o plano tangente; o terceiro, a curvatura. Num ponto crítico, os termos lineares somem e sobra a forma quadrática que o teste da segunda derivada classifica.

Ex.: para eˣcos y em (0, 0), f = 1, f_x = 1, f_y = 0, f_xx = 1, f_xy = 0, f_yy = −1. Logo eˣcos y ≈ 1 + x + (x² − y²)/2.`,
    },
  ],
  workedExamples: [
    {
      statement: "Ache e classifique os pontos críticos de f(x, y) = x³ − 3x + y² − 4y.",
      steps: [
        "f_x = 3x² − 3 = 0 dá x = ±1. f_y = 2y − 4 = 0 dá y = 2. Pontos críticos: (1, 2) e (−1, 2).",
        "Segundas derivadas: f_xx = 6x, f_yy = 2, f_xy = 0. Então D = 6x·2 − 0 = 12x.",
        "Em (1, 2): D = 12 > 0 e f_xx = 6 > 0: mínimo local, com f(1, 2) = 1 − 3 + 4 − 8 = −6.",
        "Em (−1, 2): D = −12 < 0: ponto de sela.",
        "Não há máximo local. Também não há mínimo absoluto em ℝ²: com y = 2 e x → −∞, f → −∞.",
      ],
      answer: "Mínimo local em (1, 2), com f = −6; ponto de sela em (−1, 2).",
      porque: { pergunta: "Por que o mínimo local em (1, 2) não é o mínimo absoluto?", resposta: "Porque o teste só olha a vizinhança do ponto. Longe dali quem manda é o x³: com x → −∞, f vai a −∞, bem abaixo de −6. Mínimo absoluto garantido, só em região fechada e limitada." },
    },
    {
      statement:
        "Uma caixa sem tampa deve ter volume 32 m³. Ache as dimensões que gastam menos material (menor área de superfície).",
      steps: [
        "Dimensões x, y (base) e z (altura). Área sem tampa: A = xy + 2xz + 2yz. Restrição: g = xyz = 32.",
        "Lagrange: ∇A = λ∇g dá y + 2z = λyz, x + 2z = λxz e 2x + 2y = λxy.",
        "Multiplique a 1ª por x, a 2ª por y e a 3ª por z: os lados direitos viram todos λxyz.",
        "Igualando: xy + 2xz = xy + 2yz, então x = y. E xy + 2yz = 2xz + 2yz, então xy = 2xz, ou seja, y = 2z.",
        "Com x = y = 2z: (2z)(2z)z = 4z³ = 32, z = 2, x = y = 4.",
        "A = 16 + 16 + 16 = 48 m². Conferência: x = y = 5 com z = 1,28 dá A = 25 + 25,6 = 50,6, maior.",
      ],
      answer: "Base 4 m × 4 m e altura 2 m; área mínima 48 m².",
      porque: { pergunta: "Por que multiplicar a 1ª equação por x, a 2ª por y e a 3ª por z?", resposta: "Para os três lados direitos virarem a mesma coisa, λxyz. Aí λ sai da conta: basta igualar os lados esquerdos e comparar x, y e z entre si. Pode, porque nenhum deles é zero: o volume é 32." },
    },
  ],
  simulation: { id: "lagrange-circulo", prompt: "Preveja: na circunferência x² + y² = 5, onde x + 2y é máxima? Depois percorra a volta toda e veja o ponto ficar verde quando ∇f e ∇g se alinham." },
  moreSimulations: [{ id: "forma-quadratica", prompt: "A forma ax² + bxy + cy², que é o que toda função lisa vira perto de um ponto crítico. **Preveja** o tipo de ponto com f_xx = 2, f_yy = 3 e f_xy = 4 (o botão do meio); depois mexa em b até a sela virar mínimo e anote onde D passa por zero." }],
  mindmap: {
    label: "Extremos",
    note: "Máximos e mínimos de f(x, y).",
    children: [
      {
        label: "Pontos críticos",
        note: "∇f = 0 (ou parcial inexistente).",
        children: [
          { label: "D = fxx fyy − fxy²", note: "Teste da segunda derivada." },
          { label: "D < 0: sela", note: "Sobe numa direção e desce em outra." },
        ],
      },
      {
        label: "Absolutos",
        note: "Região fechada e limitada.",
        children: [{ label: "Interior + fronteira", note: "Compare todos os valores." }],
      },
      {
        label: "Lagrange",
        note: "Extremo com restrição g = k.",
        children: [{ label: "∇f = λ∇g", note: "Curva de nível de f tangente à restrição." }],
      },
      { label: "Taylor 2ª ordem", note: "Plano tangente + forma quadrática." },
    ],
  },
  historia: {
    marcos: [
      { quando: "Antiguidade", titulo: "A lenda de Dido", texto: "Dido, lendária fundadora e primeira rainha de Cartago, dá nome a um problema antigo: cercar a maior área possível com um contorno de comprimento dado, apoiado numa linha reta. É parente do problema isoperimétrico: com um contorno de comprimento fixo, que figura tem a maior área? Os gregos já sabiam que é o círculo, mas a primeira prova rigorosa só veio no século XIX." },
      { quando: "Décadas de 1620 e 1630", titulo: "Fermat e a derivada que zera", texto: "Fermat propõe um método para achar máximos e mínimos que ele chamava de adequação. A ideia é a mesma do teste de hoje: num máximo ou mínimo de uma curva suave, a tangente é horizontal. Descartes desconfiou do método quando Mersenne lhe mostrou os textos." },
      { quando: "1754", titulo: "Lagrange jovem, em Turim", texto: "Ainda em Turim, antes dos vinte anos, Joseph-Louis Lagrange faz descobertas sobre a curva tautócrona que ajudam a fundar o cálculo das variações, a parte da matemática que procura a curva que torna uma quantidade máxima ou mínima." },
      { quando: "1788", titulo: "Mecânica sem figuras", texto: "Lagrange publica a *Mécanique analytique*. No prefácio ele avisa que o livro não tem figuras: os métodos exigem só operações algébricas. A mecânica vira um ramo da análise. É desse espírito, trocar o desenho pela conta, que vem o método dos multiplicadores que leva o nome dele:\n$$\\nabla f = \\lambda \\nabla g$$" },
      { quando: "1842", titulo: "Hesse e o determinante", texto: "Otto Hesse introduz, estudando curvas cúbicas e quadráticas, o determinante das derivadas segundas que hoje se chama hessiano. É ele que separa máximo, mínimo e sela no teste da segunda derivada:\n$$D = f_{xx} f_{yy} - f_{xy}^2$$" },
    ],
    alegorias: [
      { titulo: "O cachorro preso à trilha", texto: "Você quer chegar ao ponto mais alto de um parque, mas está preso a uma trilha: é a restrição $g = c$. No melhor ponto da trilha, ela corre lado a lado com a curva de nível do parque, e os dois gradientes ficam paralelos: $\\nabla f = \\lambda \\nabla g$. O $\\lambda$ diz quanto a altura ganharia se a trilha folgasse um pouquinho.", ondeFalha: "o método só entrega candidatos. Um ponto com gradientes paralelos pode ser o mais alto, o mais baixo ou nenhum dos dois, e é preciso comparar os valores. E se $\\nabla g = 0$ num ponto da trilha, a condição nem se aplica ali." },
      { titulo: "A sela de cavalo", texto: "Sentado numa sela, você está no ponto mais baixo se olhar da cabeça para o rabo do cavalo, e no ponto mais alto se olhar de um estribo ao outro. Por isso a derivada zera e mesmo assim não é máximo nem mínimo. O sinal de $D$ é o que denuncia a sela: $D < 0$.", ondeFalha: "quando $D = 0$ o teste não decide. $x^4 + y^4$ tem mínimo na origem e $x^4 - y^4$ tem sela, e nos dois casos $D = 0$ ali. Nesses casos é preciso olhar a função de perto." },
    ],
  },
  commonMistakes: [
    "Achar que ∇f = 0 garante extremo. Pode ser ponto de sela.",
    "Usar só o sinal de f_xx sem antes ver se D > 0. Com D < 0 é sela, qualquer que seja f_xx.",
    "Concluir algo quando D = 0. O teste não decide.",
    "Esquecer a fronteira (e os cantos) ao procurar extremos absolutos numa região fechada.",
    "Dividir por x ou por λ ao resolver o sistema e perder as soluções com x = 0 ou λ = 0.",
    "Em Lagrange, esquecer a própria restrição g = k como terceira equação.",
  ],
  curiosities: [
    "O método leva o nome de Joseph-Louis Lagrange, que levou o cálculo de variações a problemas com restrições. O tratado dele de mecânica, a Mécanique analytique, saiu em 1788 e reescreveu a mecânica de Newton sem figuras, só com análise.",
    "O ponto de sela tem esse nome pelo formato da sela de montaria: no ponto central, a superfície sobe na direção do cavalo e desce para os lados.",
  ],
  applications: [
    {
      title: "Projeto com material mínimo",
      text: "Latas, caixas e tanques: minimizar área (custo de chapa) com volume fixo é um problema de Lagrange. A lata que gasta menos chapa tem altura igual ao diâmetro, h = 2r.",
    },
    {
      title: "Ajuste de curvas (mínimos quadrados)",
      text: "Achar a reta y = ax + b que melhor passa por pontos medidos é minimizar a soma dos quadrados dos erros, uma função de a e b. Zerar ∂/∂a e ∂/∂b dá as equações normais da regressão linear.",
    },
    {
      title: "Paisagem da perda em redes neurais",
      text: "Em treino de redes, pontos de sela são muito mais comuns que mínimos locais ruins: o gradiente zera, mas a Hessiana tem curvaturas de sinais opostos. Os otimizadores com momento ajudam a sair deles.",
    },
  ],
  quiz: [
    {
      id: "extremos-e-lagrange-q5",
      kind: "mcq",
      nivel: 1,
      prompt: "Geometricamente, a condição ∇f = λ∇g diz que, no ponto ótimo:",
      options: [
        "A curva de nível de f é perpendicular à restrição.",
        "A curva de nível de f é tangente à curva de restrição g = k.",
        "∇f é zero.",
        "f e g têm o mesmo valor.",
      ],
      correct: 1,
      explanation:
        "Gradientes paralelos significam normais paralelas, ou seja, curvas tangentes. Se a curva de nível cruzasse a restrição, daria para andar sobre a restrição e aumentar f. ∇f não precisa ser zero.",
    },
    {
      id: "extremos-e-lagrange-q13",
      kind: "mcq",
      nivel: 1,
      prompt: "Um ponto crítico de f(x, y) é um ponto do domínio onde:",
      options: [
        "o teste da segunda derivada dá D > 0.",
        "f atinge o seu valor máximo.",
        "f vale zero.",
        "∇f = (0, 0) ou alguma derivada parcial não existe.",
      ],
      correct: 3,
      explanation:
        "Ponto crítico é só candidato: gradiente nulo ou parcial inexistente. Depois é que se decide se é máximo, mínimo ou sela; uma sela é ponto crítico e não é extremo.",
    },
    {
      id: "extremos-e-lagrange-q1",
      kind: "mcq",
      nivel: 2,
      prompt: "Num ponto crítico, f_xx = 2, f_yy = 3 e f_xy = 4. O ponto é:",
      options: ["Máximo local", "Mínimo local", "Ponto de sela", "O teste não decide"],
      correct: 2,
      explanation:
        "D = 2·3 − 4² = −10 < 0: sela. Quem olha só f_xx > 0 marca mínimo, mas o termo misto domina.",
    },
    {
      id: "extremos-e-lagrange-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "No teste da segunda derivada, D = 0 num ponto crítico. Isso quer dizer:",
      options: [
        "O ponto é de sela.",
        "O teste não decide; é preciso estudar f perto do ponto.",
        "O ponto é um extremo, mas não se sabe se máximo ou mínimo.",
        "f é constante perto do ponto.",
      ],
      correct: 1,
      explanation:
        "Com D = 0, tudo pode acontecer: x⁴ + y⁴ tem mínimo na origem, −x⁴ − y⁴ tem máximo e x³ + y² não tem extremo, e as três dão D = 0.",
    },
    {
      id: "extremos-e-lagrange-q8",
      kind: "mcq",
      nivel: 2,
      prompt: "Num ponto crítico, f_xx = −2, f_yy = −3 e f_xy = 1. O ponto é:",
      options: [
        "mínimo local",
        "sela",
        "o teste não decide",
        "máximo local",
      ],
      correct: 3,
      explanation: "D = f_xx·f_yy − f_xy² = 6 − 1 = 5 > 0, e f_xx < 0: máximo local. Olhar só o sinal de D esquece que D > 0 serve para máximo e para mínimo; quem decide é o sinal de f_xx.",
    },
    {
      id: "extremos-e-lagrange-q14",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual é o ponto crítico de f(x, y) = x² + y² − 4x + 6y?",
      options: [
        "(4, −6)",
        "(−2, 3)",
        "(2, −3)",
        "(0, 0)",
      ],
      correct: 2,
      explanation:
        "f_x = 2x − 4 = 0 dá x = 2; f_y = 2y + 6 = 0 dá y = −3. Completando quadrados, f = (x − 2)² + (y + 3)² − 13: é um mínimo, de valor −13.",
    },
    {
      id: "extremos-e-lagrange-q2",
      kind: "num",
      nivel: 3,
      prompt: "Qual é o valor mínimo local de f(x, y) = x² + xy + y² − 3x?",
      answer: -3,
      tolerance: 0.01,
      explanation:
        "f_x = 2x + y − 3 = 0 e f_y = x + 2y = 0 dão (2, −1). D = 2·2 − 1 = 3 > 0 e f_xx = 2 > 0: mínimo. f(2, −1) = 4 − 2 + 1 − 6 = −3.",
    },
    {
      id: "extremos-e-lagrange-q4",
      kind: "num",
      nivel: 3,
      prompt: "Pelo método de Lagrange, qual é o valor máximo de f(x, y) = xy sobre a circunferência x² + y² = 8?",
      answer: 4,
      tolerance: 0.01,
      explanation:
        "∇f = (y, x) = λ(2x, 2y) dá y = 2λx e x = 2λy, logo x² = y². Com x² + y² = 8: x² = 4. O máximo é em (2, 2) ou (−2, −2), com f = 4; o mínimo, −4, em (2, −2).",
    },
    {
      id: "extremos-e-lagrange-q7",
      kind: "mcq",
      nivel: 3,
      prompt: "Qual é o polinômio de Taylor de 2ª ordem de eˣcos y em (0, 0)?",
      options: ["1 + x + (x² − y²)/2", "1 + x + y + (x² + y²)/2", "1 + x + x²/2", "1 + x − y²/2"],
      correct: 0,
      explanation:
        "f = 1, f_x = 1, f_y = 0, f_xx = 1, f_xy = 0, f_yy = −1. Substituindo na fórmula: 1 + x + ½(x² − y²). A última alternativa esquece o x²/2.",
    },
    {
      id: "extremos-e-lagrange-q9",
      kind: "num",
      nivel: 3,
      prompt: "Qual é o valor mínimo de f(x, y) = x² + y² − 2x − 4y + 10?",
      answer: 5,
      tolerance: 0.005,
      explanation: "Completando quadrados: (x − 1)² + (y − 2)² + 5. O mínimo é 5, em (1, 2). Pelo gradiente dá o mesmo: f_x = 2x − 2 = 0 e f_y = 2y − 4 = 0.",
    },
    {
      id: "extremos-e-lagrange-q15",
      kind: "num",
      nivel: 3,
      prompt: "Qual é o valor mínimo de x² + y² + z² sobre o plano x + y + z = 6?",
      answer: 12,
      tolerance: 0.005,
      explanation: "Lagrange: (2x, 2y, 2z) = λ(1, 1, 1) dá x = y = z, e no plano cada um vale 2. Mínimo: 4 + 4 + 4 = 12. É o quadrado da distância da origem ao plano, 6/√3 = 2√3.",
    },
    {
      id: "extremos-e-lagrange-q6",
      kind: "num",
      nivel: 4,
      prompt: "Qual é o máximo absoluto de f(x, y) = x² + y² − 2x no disco x² + y² ≤ 4?",
      answer: 8,
      tolerance: 0.01,
      explanation:
        "Interior: ∇f = (2x − 2, 2y) = 0 em (1, 0), f = −1. Fronteira: x² + y² = 4, então f = 4 − 2x, com x entre −2 e 2: máximo 8 em (−2, 0). Comparando, o máximo absoluto é 8.",
    },
    {
      id: "extremos-e-lagrange-q10",
      kind: "num",
      nivel: 4,
      prompt: "Três números positivos somam 12. Qual é o maior produto possível?",
      answer: 64,
      tolerance: 0.005,
      explanation: "Lagrange com f = xyz e g = x + y + z = 12: yz = xz = xy = λ, então x = y = z = 4 e o produto é 64. Com números diferentes, como 3, 4 e 5, o produto cai para 60.",
    },
    {
      id: "extremos-e-lagrange-q11",
      kind: "mcq",
      nivel: 5,
      prompt: "Minimize f(x, y) = y sobre a curva y³ = x² pelo método de Lagrange. O que acontece?",
      options: [
        "o mínimo está em (0, 0), onde ∇g = 0, e a condição ∇f = λ∇g não tem solução ali",
        "a curva não tem ponto de mínimo",
        "o método acha o mínimo em (1, 1)",
        "o mínimo vem de λ = 0",
      ],
      correct: 0,
      explanation: "Na curva, y = x^(2/3) ≥ 0, com mínimo 0 na origem. Mas ∇g = (−2x, 3y²) é nulo ali, e ∇f = (0, 1) nunca é múltiplo do vetor nulo. O método só vale onde ∇g ≠ 0; pontos com ∇g = 0 precisam ser testados à parte.",
    },
    {
      id: "extremos-e-lagrange-q12",
      kind: "num",
      nivel: 5,
      prompt: "Qual é o maior volume de uma caixa retangular, de faces paralelas aos planos coordenados, inscrita no elipsoide x²/4 + y²/9 + z² = 1?",
      answer: 9.2376,
      alternativas: ["16√3/3", "2√3/3", "16", "48"],
      tolerance: 0.001,
      explanation: "A caixa tem vértice (x, y, z) e volume 8xyz. Por Lagrange, cada parcela x²/4, y²/9 e z² vale 1/3: x = 2/√3, y = 3/√3 e z = 1/√3. Volume = 8·2·3·1/(3√3) = 16/√3 = 16√3/3 (≈ 9,2). Esquecer o fator 8, das oito partes da caixa, dá 2√3/3. E 48 é a caixa que contém o elipsoide, não a que cabe nele.",
    },
  ],
  problemIds: [],
};
