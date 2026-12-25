import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "gradiente-e-plano-tangente",
  title: "Gradiente, derivada direcional e plano tangente",
  summary:
    "O gradiente junta as derivadas parciais num vetor que aponta para onde f cresce mais rápido; a derivada direcional é a projeção dele numa direção; e o plano tangente com as diferenciais dá a melhor aproximação linear de f.",
  objectives: [
    "Calcular o gradiente e a derivada direcional numa direção dada.",
    "Identificar a direção e a taxa de maior crescimento e de maior decrescimento.",
    "Usar o fato de o gradiente ser ortogonal às curvas e superfícies de nível.",
    "Escrever o plano tangente a z = f(x, y) e a uma superfície de nível F(x, y, z) = k.",
    "Estimar variações e erros com a diferencial total.",
  ],
  prerequisites: ["derivadas-parciais"],
  antes: [
    { tema: "Derivadas parciais", lembrete: "f_x congela y e deriva em x; f_y congela x e deriva em y." },
    { tema: "Produto escalar", lembrete: "(a, b)·(c, d) = ac + bd = |u||v|cos θ. Dá zero quando os vetores são perpendiculares." },
    { tema: "Módulo e vetor unitário", lembrete: "|v| = √(v₁² + v₂²), e v/|v| aponta para o mesmo lado, com tamanho 1." },
    { tema: "Reta tangente", lembrete: "Perto de a, f(x) ≈ f(a) + f′(a)(x − a). O plano tangente é a mesma ideia com duas variáveis." },
  ],
  hook: {
    question:
      "Você está num morro cuja altura é h(x, y) = 100 − x² − 2y², no ponto (2, 1). Sem fazer conta: andar para leste (direção x) ou para norte (direção y) desce mais rápido? E existe uma direção que desce ainda mais rápido que as duas?",
    answer:
      "h_x = −2x = −4 e h_y = −4y = −4: para leste e para norte desce na mesma taxa, 4 metros por metro. A direção mais íngreme é a do **gradiente** ∇h = (−4, −4), e descer mais rápido é ir contra ele, na diagonal (1, 1)/√2, com taxa |∇h| = 4√2 ≈ 5,66, maior que 4. Nenhuma direção dos eixos é a mais íngreme em geral: o gradiente combina as duas.",
  },
  sections: [
    {
      title: "Derivada direcional",
      body: `As parciais medem a taxa de variação só nas direções dos eixos. Para uma direção qualquer, dada por um vetor **unitário** u = (u₁, u₂):

$$ D_{\\mathbf{u}} f(a,b) = \\lim_{h\\to 0} \\dfrac{f(a + hu_1,\\, b + hu_2) - f(a,b)}{h}

Se f é diferenciável, isso se reduz a um produto escalar:

$$ D_{\\mathbf{u}} f = f_x\\,u_1 + f_y\\,u_2 = \\nabla f \\cdot \\mathbf{u}

> A direção precisa ser **unitária**. Se o enunciado der v = (3, 4), use u = v/|v| = (0,6; 0,8). Sem normalizar, a resposta sai multiplicada por |v|.`,
      pausa: { pergunta: "Na direção u, a taxa de variação é 5. Quanto ela vale na direção oposta?", resposta: "−5. Na conta, ∇f · (−u) = −(∇f · u). Se andar para um lado sobe, andar para o lado contrário desce, no mesmo ritmo." },
    },
    {
      title: "Vetor gradiente",
      body: `$$ \\nabla f(x,y) = \\left( f_x,\\; f_y \\right) \\qquad \\nabla f(x,y,z) = \\left( f_x,\\; f_y,\\; f_z \\right)

Como $D_{\\mathbf{u}} f = |\\nabla f|\\cos\\theta$, onde θ é o ângulo entre ∇f e u:

- **maior crescimento** na direção de ∇f (θ = 0), com taxa |∇f|;
- **maior decrescimento** na direção de −∇f (θ = π), com taxa −|∇f|;
- **taxa zero** nas direções perpendiculares a ∇f (θ = π/2).

As direções de taxa zero são as que andam ao longo da curva de nível. Por isso o **gradiente é ortogonal às curvas de nível** (e, em três variáveis, às superfícies de nível). No mapa topográfico, ele cruza as curvas de cota em ângulo reto, apontando morro acima.`,
      pausa: { pergunta: "Você está num morro e quer andar sem subir nem descer. Para que lado vai, em relação ao gradiente?", resposta: "Perpendicular a ele, para um lado ou para o outro. Aí cos θ = 0 e a taxa é zero: você anda em cima da curva de nível." },
    },
    {
      title: "Plano tangente e reta normal",
      body: `**Gráfico z = f(x, y).** O plano tangente no ponto (a, b, f(a, b)) é

$$ z = f(a,b) + f_x(a,b)(x-a) + f_y(a,b)(y-b)

**Superfície de nível F(x, y, z) = k.** O gradiente ∇F(P) é normal à superfície em P, então o plano tangente é

$$ F_x(P)(x-x_0) + F_y(P)(y-y_0) + F_z(P)(z-z_0) = 0

e a **reta normal** passa por P na direção ∇F(P).

O primeiro caso é um caso particular do segundo, com F(x, y, z) = f(x, y) − z.`,
    },
    {
      title: "Aproximação linear e diferenciais",
      body: `Perto de (a, b), o plano tangente aproxima a superfície:

$$ f(x,y) \\approx f(a,b) + f_x(a,b)\\,\\Delta x + f_y(a,b)\\,\\Delta y

A **diferencial total** dá a variação estimada:

$$ dz = f_x\\,dx + f_y\\,dy

Uso típico: **propagação de erro**. Se V = πr²h com r = 5 cm e h = 10 cm medidos com erros dr e dh, então dV = 2πrh·dr + πr²·dh. Cada termo mostra o peso de cada medida no erro final.

f é **diferenciável** em (a, b) quando o erro dessa aproximação some mais rápido que a distância ao ponto. Parciais contínuas perto de (a, b) garantem isso.`,
      pausa: { pergunta: "No cilindro V = πr²h com r = 5 cm e h = 10 cm, 1 mm de erro pesa mais no raio ou na altura?", resposta: "No raio. Os pesos são V_r = 2πrh = 100π e V_h = πr² = 25π: o mesmo erro no raio muda o volume quatro vezes mais." },
    },
  ],
  workedExamples: [
    {
      statement:
        "f(x, y) = x²y + 3y². Calcule a derivada direcional em (1, 2) na direção de v = (3, 4) e a taxa máxima de crescimento nesse ponto.",
      steps: [
        "Parciais: f_x = 2xy e f_y = x² + 6y.",
        "Em (1, 2): ∇f = (4, 13).",
        "v não é unitário: |v| = 5, então u = (0,6; 0,8).",
        "D_u f = 4·0,6 + 13·0,8 = 2,4 + 10,4 = 12,8.",
        "A taxa máxima é |∇f| = √(16 + 169) = √185 ≈ 13,6, na direção de (4, 13).",
        "Conferência: 12,8 < 13,6, como deve ser, porque v não aponta exatamente na direção do gradiente.",
      ],
      answer: "D_u f(1, 2) = 12,8; taxa máxima √185 ≈ 13,6, na direção de ∇f = (4, 13).",
      porque: { pergunta: "Por que dividir v pelo módulo antes de fazer o produto escalar?", resposta: "Porque a taxa é por unidade de distância andada. Com v = (3, 4), que mede 5, o produto daria 64, que é 5 vezes a taxa verdadeira, 12,8." },
    },
    {
      statement: "Ache o plano tangente à esfera x² + y² + z² = 14 no ponto (1, 2, 3).",
      steps: [
        "Escreva como superfície de nível: F = x² + y² + z², k = 14.",
        "∇F = (2x, 2y, 2z) = (2, 4, 6) em (1, 2, 3). É o vetor normal.",
        "Plano: 2(x − 1) + 4(y − 2) + 6(z − 3) = 0.",
        "Dividindo por 2: x + 2y + 3z = 14.",
        "Conferência: o ponto (1, 2, 3) satisfaz 1 + 4 + 9 = 14, e a normal (1, 2, 3) é o próprio raio, como deve ser numa esfera.",
      ],
      answer: "x + 2y + 3z = 14.",
      porque: { pergunta: "Por que o gradiente de F serve como vetor normal do plano tangente?", resposta: "Porque a esfera é uma superfície de nível: andando sobre ela, F não muda, e a taxa ∇F · u é zero para toda direção u tangente. Um vetor perpendicular a todas as direções tangentes é a normal." },
    },
  ],
  simulation: { id: "gradiente-direcional", prompt: "Preveja: girando a direção u em volta do ponto, quando a derivada direcional vale zero? Depois mova o ponto e compare o gráfico de baixo com |∇f|." },
  moreSimulations: [{ id: "linearizacao", prompt: "Um corte da superfície e do plano tangente. **Preveja** o que acontece com o erro quando a distância cai à metade; depois diminua h e olhe o erro / h e o erro / h²." }],
  mindmap: {
    label: "Gradiente",
    note: "∇f = (fx, fy): o vetor das parciais.",
    children: [
      {
        label: "Derivada direcional",
        note: "Du f = ∇f · u, com u unitário.",
        children: [
          { label: "Máx: direção de ∇f", note: "Taxa |∇f|." },
          { label: "Mín: direção de −∇f", note: "Taxa −|∇f|." },
        ],
      },
      { label: "⊥ curvas de nível", note: "Ao longo da curva de nível a taxa é zero." },
      {
        label: "Plano tangente",
        note: "z = f + fx Δx + fy Δy.",
        children: [{ label: "F(x,y,z) = k", note: "Normal ∇F(P)." }],
      },
      { label: "Diferencial dz", note: "fx dx + fy dy: estimar variações e erros." },
    ],
  },
  historia: {
    marcos: [
      { quando: "Décadas de 1620 e 1630", titulo: "Fermat e as tangentes", texto: "Pierre de Fermat, formado em direito e conselheiro em Toulouse, desenvolve um método para achar máximos, mínimos e retas tangentes a curvas e o envia aos matemáticos de Paris. A reta tangente é a avó do plano tangente: a melhor aproximação reta de uma curva num ponto." },
      { quando: "1843", titulo: "Hamilton e a ponte de Dublin", texto: "William Rowan Hamilton descobre os quatérnios andando à beira de um canal em Dublin e grava as fórmulas $i^2 = j^2 = k^2 = ijk = -1$ na pedra de uma ponte. Os $\\mathbf{i}$, $\\mathbf{j}$ e $\\mathbf{k}$ dos vetores vêm daí. Hamilton também usou um operador que junta as derivadas parciais com esses vetores, que ele desenhava como um triângulo deitado." },
      { quando: "1847", titulo: "Cauchy desce o morro", texto: "Cauchy propõe um método para achar mínimos: dar passos na direção oposta ao gradiente, que é a direção de descida mais rápida. Hoje esse método, a descida do gradiente, é o que treina as redes neurais. A mesma ideia aparece na matéria de Deep Learning." },
      { quando: "1870", titulo: "O nome nabla", texto: "O símbolo $\\nabla$ ganha o nome nabla por sugestão de William Robertson Smith, numa carta ao físico Peter Guthrie Tait. Nabla era uma harpa fenícia, com o mesmo formato de triângulo invertido. O gradiente se escreve assim até hoje:\n$$\\nabla f = \\left( \\frac{\\partial f}{\\partial x},\\ \\frac{\\partial f}{\\partial y} \\right)$$" },
      { quando: "1881 e 1884", titulo: "Gibbs simplifica os vetores", texto: "Josiah Willard Gibbs imprime notas de análise vetorial para seus alunos. Com ideias de Grassmann, monta um sistema bem mais fácil de aplicar à física que o de Hamilton. Oliver Heaviside chega a algo parecido de forma independente. A versão em livro só sai em 1901, organizada por um aluno de Gibbs. É essa a linguagem de vetores do seu curso." },
    ],
    alegorias: [
      { titulo: "A bússola do alpinista na neblina", texto: "Na neblina, o alpinista não vê o pico. Mas sente o chão sob os pés. O gradiente é a bússola que, em cada ponto, aponta a direção de subida mais íngreme, e o tamanho dele diz quanto se sobe por metro andado nessa direção. Andar perpendicular a ele é andar na curva de nível, sem subir nem descer.", ondeFalha: "a bússola só conhece o chão onde você pisa. Seguindo ela, você pode parar num morrinho e achar que é o pico, porque ali o gradiente é zero. Ela não sabe nada sobre o pico mais alto da região." },
      { titulo: "A tábua encostada no morro", texto: "O plano tangente é como uma tábua plana encostada no morro num ponto. Bem perto do ponto, a tábua e o morro quase não se distinguem: é por isso que dá para trocar a função pelo plano para fazer contas aproximadas.", ondeFalha: "tangente não quer dizer só encostar. Num ponto de sela, como na origem de $z = x^2 - y^2$, o plano tangente é horizontal e corta a superfície: fica acima dela numa direção e abaixo na outra." },
    ],
  },
  commonMistakes: [
    "Usar a direção v sem normalizar. A derivada direcional pede vetor unitário.",
    "Achar que a taxa máxima é a maior das parciais. É |∇f|, que combina as duas.",
    "Escrever o plano tangente com as parciais calculadas em (x, y) genérico, e não no ponto (a, b).",
    "Confundir o gradiente de f(x, y), que é um vetor do plano, com a normal ao gráfico, que é (f_x, f_y, −1) no espaço.",
    "Somar os erros com sinal na propagação de erro, quando a pergunta é pelo erro máximo: aí cada termo entra em módulo.",
  ],
  curiosities: [
    "A descida do gradiente, que treina praticamente toda rede neural, é atribuída a Cauchy, que a propôs em 1847; Hadamard chegou a um método parecido, de forma independente, em 1907.",
  ],
  applications: [
    {
      title: "Treino de redes neurais",
      text: "A perda L depende de milhões de pesos. O passo da descida do gradiente é w ← w − η∇L: andar contra o gradiente é a direção de maior decrescimento, exatamente o resultado desta aula, em dimensão alta.",
    },
    {
      title: "Escoamento e calor",
      text: "O calor flui de quente para frio na direção de −∇T (lei de Fourier), e a água escorre por um terreno na direção de −∇h. Em ambos, as linhas de fluxo cruzam as curvas de nível em ângulo reto.",
    },
    {
      title: "Incerteza de medida",
      text: "Em laboratório, a incerteza de uma grandeza calculada, como o volume de um cilindro medido com paquímetro, sai da diferencial total: cada parcial pondera o erro de uma das medidas.",
    },
  ],
  quiz: [
    {
      id: "gradiente-e-plano-tangente-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "Em que direção f cresce mais rápido a partir de um ponto P?",
      options: [
        "Na direção do eixo da maior derivada parcial.",
        "Na direção de ∇f(P).",
        "Ao longo da curva de nível que passa por P.",
        "Na direção de −∇f(P).",
      ],
      correct: 1,
      explanation:
        "D_u f = |∇f|cos θ é máximo em θ = 0. O eixo da maior parcial só coincide com isso se a outra parcial for zero. Ao longo da curva de nível a taxa é zero, e −∇f é a direção de maior decrescimento.",
    },
    {
      id: "gradiente-e-plano-tangente-q4",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual a relação entre ∇f(P) e a curva de nível de f que passa por P?",
      options: [
        "∇f(P) aponta para o centro de curvatura da curva de nível.",
        "∇f(P) é tangente à curva de nível em P.",
        "∇f(P) é perpendicular à curva de nível em P.",
        "Não há relação geral.",
      ],
      correct: 2,
      explanation:
        "Ao longo da curva de nível f não varia, então D_u f = ∇f · u = 0 para u tangente: ∇f é perpendicular. Confundir com tangente é o erro clássico.",
    },
    {
      id: "gradiente-e-plano-tangente-q15",
      kind: "mcq",
      nivel: 1,
      prompt: "Para f(x, y) = x² + y², quanto vale ∇f(1, 2)?",
      options: [
        "(2, 2)",
        "(1, 2)",
        "5",
        "(2, 4)",
      ],
      correct: 3,
      explanation:
        "∇f = (f_x, f_y) = (2x, 2y) é um vetor. Em (1, 2): (2, 4). O número 5 é o valor de f no ponto, não o gradiente.",
    },
    {
      id: "gradiente-e-plano-tangente-q1",
      kind: "num",
      nivel: 2,
      prompt: "f(x, y) = x²y + 3y². Calcule a derivada direcional em (1, 2) na direção de v = (3, 4).",
      answer: 12.8,
      tolerance: 0.01,
      explanation: "∇f(1, 2) = (4, 13). u = (0,6; 0,8). D_u f = 2,4 + 10,4 = 12,8. Sem normalizar v, sairia 64, cinco vezes mais.",
    },
    {
      id: "gradiente-e-plano-tangente-q3",
      kind: "num",
      nivel: 2,
      prompt: "T(x, y) = 100 − x² − 2y². Qual é a maior taxa de variação de T em (2, 1)?",
      answer: 5.65685,
      alternativas: ["4√2", "8", "32", "2√2"],
      tolerance: 0.01,
      explanation: "∇T = (−2x, −4y) = (−4, −4). A taxa máxima é |∇T| = √(16 + 16) = √32 = 4√2. Somar os módulos das componentes dá 8, e parar antes da raiz dá 32.",
    },
    {
      id: "gradiente-e-plano-tangente-q6",
      kind: "mcq",
      nivel: 2,
      prompt: "O plano tangente à superfície F(x, y, z) = k em P tem vetor normal:",
      options: ["∇F(P)", "(F_x, F_y, −1) em P", "(1, 1, 1)", "O vetor posição de P"],
      correct: 0,
      explanation:
        "A superfície é uma superfície de nível de F, e o gradiente é normal a ela. (f_x, f_y, −1) é a normal no caso particular z = f(x, y). O vetor posição só é normal na esfera centrada na origem.",
    },
    {
      id: "gradiente-e-plano-tangente-q8",
      kind: "num",
      nivel: 2,
      prompt: "f(x, y) = x² + y². Calcule |∇f(3, 4)|.",
      answer: 10,
      tolerance: 0.005,
      explanation: "∇f = (2x, 2y) = (6, 8) e |∇f| = √(36 + 64) = 10. O gradiente aponta para fora, se afastando da origem, onde f cresce.",
    },
    {
      id: "gradiente-e-plano-tangente-q5",
      kind: "num",
      nivel: 3,
      prompt:
        "Use o plano tangente de f(x, y) = x² + y² em (1, 2) para estimar f(1,1; 1,9).",
      answer: 4.8,
      tolerance: 0.005,
      explanation: "f(1, 2) = 5, f_x = 2, f_y = 4. f ≈ 5 + 2(0,1) + 4(−0,1) = 4,8. O valor exato é 4,82.",
    },
    {
      id: "gradiente-e-plano-tangente-q7",
      kind: "num",
      nivel: 3,
      prompt:
        "V = πr²h. Com r = 5 cm e h = 10 cm, estime pela diferencial a variação de V quando r aumenta 0,1 cm e h aumenta 0,2 cm.",
      answer: 47.1239,
      alternativas: ["15π", "45π/2", "10π", "5π"],
      unit: "cm³",
      tolerance: 0.01,
      explanation: "dV = 2πrh·dr + πr²·dh = 100π·0,1 + 25π·0,2 = 10π + 5π = 15π cm³ (≈ 47 cm³). O raio, com metade do acréscimo, contribui com o dobro da altura. Trocar os dois acréscimos de lugar dá 45π/2.",
    },
    {
      id: "gradiente-e-plano-tangente-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "Num ponto P, ∇f(P) = (0, 0). Então:",
      options: [
        "P é máximo local",
        "f é constante perto de P",
        "P é ponto crítico: toda derivada direcional ali vale 0, e P pode ser máximo, mínimo ou sela",
        "não existe plano tangente em P",
      ],
      correct: 2,
      explanation: "Gradiente nulo só diz que o plano tangente é horizontal. Em x² + y², x² − y² e −x² − y², a origem tem ∇f = 0 e é, respectivamente, mínimo, sela e máximo. O plano tangente existe, só é horizontal.",
    },
    {
      id: "gradiente-e-plano-tangente-q10",
      kind: "num",
      nivel: 3,
      prompt: "f(x, y, z) = xyz. Calcule a derivada direcional em (1, 2, 3) na direção de v = (1, 1, 1).",
      answer: 6.35085,
      alternativas: ["11√3/3", "11", "11/3", "7"],
      tolerance: 0.001,
      explanation: "∇f = (yz, xz, xy) = (6, 3, 2) e u = v/|v| = (1, 1, 1)/√3. D_u f = (6 + 3 + 2)/√3 = 11/√3 = 11√3/3. Esquecer de normalizar v dá 11. E 7 é |∇f|, a maior taxa possível nesse ponto, não a desta direção.",
    },
    {
      id: "gradiente-e-plano-tangente-q11",
      kind: "num",
      nivel: 4,
      prompt: "O plano tangente a z = x² + y² em (1, 2, 5) corta o eixo z em que altura?",
      answer: -5,
      tolerance: 0.005,
      explanation: "z = 5 + 2(x − 1) + 4(y − 2). No eixo z, x = y = 0: z = 5 − 2 − 8 = −5. O plano passa abaixo da origem porque a superfície curva para cima e o plano fica por baixo dela.",
    },
    {
      id: "gradiente-e-plano-tangente-q13",
      kind: "mcq",
      nivel: 4,
      prompt: "Uma formiga está em (1, 1) num chão com temperatura T = x² − y². Em que direção ela anda sem esquentar nem esfriar, no primeiro instante?",
      options: [
        "(1, −1)/√2",
        "(−1, 1)/√2",
        "(1, 1)/√2",
        "qualquer uma, porque T(1, 1) = 0",
      ],
      correct: 2,
      explanation: "∇T = (2x, −2y) = (2, −2). Sem variação é perpendicular ao gradiente: (1, 1)/√2. A primeira é a direção do gradiente, onde mais esquenta; a segunda, a oposta, onde mais esfria. T valer 0 no ponto não diz nada sobre como T muda.",
    },
    {
      id: "gradiente-e-plano-tangente-q12",
      kind: "num",
      nivel: 5,
      prompt: "As superfícies x² + y² + z² = 9 e z = x² + y² − 3 se cruzam em (2, 1, 2). Qual é o cosseno do ângulo entre elas nesse ponto? É o ângulo entre os vetores normais.",
      answer: 0.581914,
      alternativas: ["8√21/63", "4√21/21", "√5/3", "5√105/63"],
      tolerance: 0.002,
      explanation: "Normais: ∇(x² + y² + z²) = (4, 2, 4) e ∇(x² + y² − z) = (4, 2, −1). cos θ = (16 + 4 − 4)/(6·√21) = 8/(3√21) = 8√21/63, um ângulo de cerca de 54°. Escrever a segunda superfície como F = x² + y² − z − 3 = 0 é o passo que costuma faltar: sem o −z, a normal sai (4, 2, 0), e o cosseno, √5/3.",
    },
    {
      id: "gradiente-e-plano-tangente-q14",
      kind: "num",
      nivel: 5,
      prompt: "Alguém sobe o morro z = 100 − x² − 2y² a partir de (2, 1), sempre na direção do gradiente. A projeção do caminho no plano é y = c·xᵏ. Qual é k?",
      answer: 2,
      tolerance: 0.005,
      explanation: "∇z = (−2x, −4y), e o caminho é paralelo a ele: dy/dx = (−4y)/(−2x) = 2y/x. Separando, dy/y = 2 dx/x, então ln y = 2 ln x + C e y = c·x². Por (2, 1), c = 1/4. Não é uma reta até o topo: o caminho de maior subida curva.",
    },
  ],
  problemIds: [],
};
