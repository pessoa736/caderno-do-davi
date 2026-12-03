import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "vistas-ortograficas",
  title: "Vistas Ortográficas, Linhas e Escalas",
  summary:
    "Projetar a peça em planos perpendiculares dá vistas em verdadeira grandeza; no 1º diedro (padrão ABNT), a vista superior vai abaixo da frontal, e as escalas só mudam o tamanho do traço, nunca o valor das cotas.",
  objectives: [
    "Posicionar corretamente as vistas frontal, superior e laterais no 1º e no 3º diedro e reconhecer o símbolo de cada método.",
    "Usar a correspondência entre vistas: largura entre frontal e superior, altura entre frontal e lateral, profundidade entre superior e lateral.",
    "Escolher o tipo de linha certo: contínua grossa, contínua fina, tracejada e traço-ponto.",
    "Converter medidas entre desenho e peça em escalas de redução e de ampliação.",
    "Escolher a vista frontal e o número mínimo de vistas que definem a peça.",
  ],
  hook: {
    question:
      "Você recebe um desenho de uma empresa americana e outro de uma empresa brasileira da mesma peça em L. Nos dois, uma das vistas aparece logo abaixo da frontal. É a mesma vista nos dois desenhos?",
    answer:
      "**Não.** No desenho brasileiro (1º diedro, ABNT), a vista abaixo da frontal é a **superior**: a peça fica entre o observador e o plano, e o que se vê de cima é projetado no plano de baixo. No desenho americano (3º diedro), o plano fica entre o observador e a peça, e a vista abaixo da frontal é a **inferior**. Por isso a norma exige o **símbolo do método** na legenda: sem ele, o mesmo desenho pode ser lido como duas peças diferentes.",
  },
  sections: [
    {
      title: "Projeção ortogonal e diedros",
      body: `Na **projeção ortogonal**, os raios projetantes são paralelos entre si e **perpendiculares** ao plano. Toda face paralela ao plano aparece em **verdadeira grandeza**, sem deformação. É o que permite medir direto no desenho.

Dois planos perpendiculares, um vertical e um horizontal, dividem o espaço em quatro **diedros**. O que muda entre os métodos é onde fica a peça:

- **1º diedro:** observador → **peça** → plano. A peça é projetada \"para trás\" dela. É o método da ABNT (NBR 17006) e o usado no Brasil e na Europa.
- **3º diedro:** observador → **plano** → peça. O plano é como uma janela transparente na frente da peça. É o usado nos EUA e no Canadá.

Rebatendo os planos para a folha, as vistas ficam em posições fixas umas em relação às outras, e é por essa posição que se lê o desenho.`,
    },
    {
      title: "Posição das vistas: 1º × 3º diedro",
      body: `Tomando a **vista frontal** como referência:

**1º diedro (ABNT):**

- **superior** → **abaixo** da frontal;
- **lateral esquerda** → à **direita** da frontal;
- lateral direita → à esquerda; inferior → acima.

**3º diedro:**

- **superior** → **acima** da frontal;
- **lateral direita** → à **direita** da frontal;
- lateral esquerda → à esquerda; inferior → abaixo.

> Macete do 1º diedro: a vista vai para o lado **oposto** de onde você olha. Olhou de cima, desenha embaixo; olhou pela esquerda, desenha à direita. No 3º diedro, a vista fica do **mesmo** lado de onde se olha.

**Símbolo do método:** um tronco de cone desenhado pelo próprio método, visto de lado (trapézio) e de frente (dois círculos concêntricos). Para ler, olhe a **ponta estreita do trapézio**: se ela aponta **para longe** dos círculos, é **1º diedro**; se aponta **para** os círculos, é **3º diedro**. O símbolo vai obrigatoriamente na legenda.`,
    },
    {
      title: "Correspondência entre vistas",
      body: `As vistas são **alinhadas** pelos projetores. Por isso, cada dimensão aparece em duas vistas e tem de bater:

- **Largura (comprimento):** frontal e superior, alinhadas na vertical.
- **Altura:** frontal e lateral, alinhadas na horizontal.
- **Profundidade:** superior e lateral. É a correspondência mais difícil, porque gira 90° ao passar de uma vista para a outra. Usa-se uma linha auxiliar a 45° para transportá-la.

Toda aresta de uma vista tem de corresponder a uma aresta, a um contorno ou a uma mudança de face nas outras vistas. Quando um traço \"não tem par\", o desenho está errado ou falta uma linha oculta.

**Escolha da frontal:** a vista que mostra a forma mais característica da peça, com menos linhas ocultas e na posição de uso ou de fabricação. **Número de vistas:** o mínimo que define a peça sem ambiguidade. Em geral são 2 ou 3; uma peça cilíndrica com a cota Ø pode precisar de uma só.`,
    },
    {
      title: "Tipos de linha (NBR 16861)",
      body: `Cada tipo de linha tem um significado:

- **Contínua grossa:** arestas e contornos **visíveis**.
- **Contínua fina:** linhas de cota e de chamada, hachuras, linhas de interseção imaginárias.
- **Tracejada:** arestas e contornos **não visíveis** (ocultos).
- **Traço e ponto, fina:** **linhas de centro**, eixos de simetria, trajetórias. Também o traço do plano de corte, engrossada nas pontas.
- **Contínua fina à mão livre ou em ziguezague:** limite de vista parcial ou de corte parcial.

Quando duas linhas coincidem, vale a **prioridade**: visível > oculta > linha de centro. Uma aresta visível esconde a oculta que estiver atrás dela.

> Todo furo ou elemento cilíndrico ganha linha de centro: duas no círculo, cruzando no centro, e uma ao longo do eixo na vista lateral.`,
    },
    {
      title: "Escalas",
      body: `A **escala** é a razão entre a medida no desenho e a medida real:

$$ \\text{escala} = \\text{desenho} : \\text{real} \\qquad \\text{desenho} = \\text{real} \\times \\text{escala}

- **Natural:** 1:1.
- **Redução:** 1:2, 1:5, 1:10, 1:20, 1:50, 1:100…, para peças grandes e plantas.
- **Ampliação:** 2:1, 5:1, 10:1…, para peças pequenas e detalhes.

Ex.: uma peça de 240 mm em 1:5 vira 48 mm no papel. Um traço de 36 mm em 2:1 representa 18 mm reais.

> **Cotas sempre em verdadeira grandeza.** Em qualquer escala, a cota escrita é a medida **real** da peça. Um furo de 80 mm desenhado em 1:2 tem 40 mm no papel e cota \"80\".

A escala principal vai na legenda. Um detalhe ampliado leva a sua própria escala ao lado, como \"DETALHE A (5:1)\".`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Um bloco em L tem 60 mm de largura, 40 mm de altura e 25 mm de profundidade. Diga onde fica cada vista no 1º diedro e quais medidas aparecem em cada uma. Depois diga o que muda no 3º diedro.",
      steps: [
        "Frontal (referência): mostra largura × altura = 60 × 40 e o contorno em L.",
        "1º diedro, superior: fica abaixo da frontal e mostra largura × profundidade = 60 × 25. A largura se alinha verticalmente com a frontal.",
        "1º diedro, lateral esquerda: fica à direita da frontal e mostra profundidade × altura = 25 × 40. A altura se alinha horizontalmente com a frontal.",
        "A profundidade (25) aparece na superior e na lateral. Para transportá-la entre as duas, usa-se a linha a 45°.",
        "3º diedro: a superior sobe para cima da frontal e a lateral direita fica à direita. As dimensões de cada vista não mudam, só a posição.",
        "Legenda: símbolo do 1º diedro (trapézio à esquerda) ou do 3º (trapézio à direita).",
      ],
      answer:
        "1º diedro: superior abaixo (60 × 25), lateral esquerda à direita (25 × 40). 3º diedro: superior acima, lateral direita à direita. As medidas são as mesmas; só a posição muda.",
    },
    {
      statement:
        "A planta de uma sala de 4,2 m × 3,5 m será desenhada numa folha A4. Qual é o tamanho no papel em 1:50? E em 1:20? Qual escala cabe na área útil de cerca de 180 × 277 mm?",
      steps: [
        "Trabalhe em milímetros: 4,2 m = 4200 mm; 3,5 m = 3500 mm.",
        "1:50 → divida por 50: 4200/50 = 84 mm e 3500/50 = 70 mm.",
        "1:20 → divida por 20: 4200/20 = 210 mm e 3500/20 = 175 mm.",
        "A área útil tem cerca de 180 mm na menor direção e 277 mm na maior. Em 1:20, 210 × 175 cabe com a folha deitada (277 × 180), mas sem espaço para cotas.",
        "1:50 cabe com folga e deixa espaço para cotas e legenda. 1:25 (168 × 140) seria um meio-termo, se o professor aceitar essa escala.",
        "Em qualquer escala, as cotas escritas continuam 4200 e 3500.",
      ],
      answer: "1:50 → 84 × 70 mm; 1:20 → 210 × 175 mm. As duas cabem, mas 1:50 deixa espaço para cotar.",
    },
  ],
  mindmap: {
    label: "Vistas ortográficas",
    note: "Projeções perpendiculares em verdadeira grandeza.",
    children: [
      {
        label: "Diedros",
        note: "Onde está a peça em relação ao plano.",
        children: [
          { label: "1º diedro (ABNT)", note: "Superior abaixo; lat. esquerda à direita." },
          { label: "3º diedro (EUA)", note: "Superior acima; lat. direita à direita." },
          { label: "Símbolo na legenda", note: "Ponta do trapézio longe dos círculos: 1º diedro." },
        ],
      },
      {
        label: "Correspondência",
        note: "Cada medida aparece em duas vistas.",
        children: [
          { label: "Largura", note: "Frontal ↔ superior." },
          { label: "Altura", note: "Frontal ↔ lateral." },
          { label: "Profundidade", note: "Superior ↔ lateral, via linha a 45°." },
        ],
      },
      {
        label: "Linhas",
        note: "NBR 16861.",
        children: [
          { label: "Grossa: visível", note: "Contornos e arestas visíveis." },
          { label: "Tracejada: oculta", note: "Arestas não visíveis." },
          { label: "Traço-ponto: centro", note: "Eixos, simetria, furos." },
        ],
      },
      { label: "Escalas", note: "Desenho = real × escala; cota = medida real." },
    ],
  },
  commonMistakes: [
    "Pôr a vista superior acima da frontal no 1º diedro. Isso é o 3º diedro. No método da ABNT, a superior vai abaixo.",
    "Cotar a medida do papel em vez da real: em 1:2, um furo de 80 mm tem 40 mm desenhados, mas a cota é 80.",
    "Errar o sentido da escala: em 1:5 o desenho é 5 vezes MENOR (divide); em 5:1, 5 vezes MAIOR (multiplica).",
    "Desalinhar as vistas ou trocar largura por profundidade na vista lateral, que é o efeito do giro de 90°.",
    "Esquecer linhas de centro em furos e elementos cilíndricos, ou desenhar arestas ocultas com linha contínua.",
  ],
  curiosities: [
    "O formato A0 tem área de exatamente 1 m², e cada formato seguinte é a metade do anterior. A proporção dos lados, 1 : √2, é a única que se mantém quando a folha é dobrada ao meio. Por isso um A3 dobrado vira um A4 da mesma forma.",
    "A geometria descritiva, base das vistas ortográficas, foi sistematizada por Gaspard Monge no fim do século XVIII. Ela chegou a ser tratada como segredo militar na França, por permitir projetar fortificações sem cálculos longos.",
    "A diferença entre 1º e 3º diedro é uma fonte clássica de erro em projetos internacionais. Uma peça fabricada lendo o método errado sai espelhada, e por isso o símbolo do método é obrigatório na legenda.",
  ],
  applications: [
    {
      title: "Ler desenhos de fornecedores",
      text: "Catálogos e desenhos de fornecedores americanos e asiáticos costumam vir no 3º diedro. Antes de fabricar ou de conferir uma peça, ache o símbolo do método na legenda. Ler um desenho do 3º diedro como se fosse do 1º inverte a posição de furos e rasgos, e a peça sai errada mesmo com todas as cotas certas.",
    },
    {
      title: "Do CAD para a folha",
      text: "No Fusion, o modelo 3D gera as vistas automaticamente, mas quem escolhe o método de projeção, a vista frontal, as vistas necessárias e a escala da folha é você, nas configurações do desenho. Na P3, a legenda precisa ter o símbolo correto do diedro, que é um dos itens avaliados.",
    },
  ],
  quiz: [
    {
      id: "vistas-ortograficas-q1",
      kind: "mcq",
      prompt: "No 1º diedro (ABNT), onde fica a vista superior em relação à frontal?",
      options: ["Acima", "Abaixo", "À direita", "À esquerda"],
      correct: 1,
      explanation:
        "No 1º diedro a peça fica entre o observador e o plano, e a vista vai para o lado oposto ao de onde se olha: olhando de cima, ela aparece embaixo. \"Acima\" é a posição do 3º diedro, o erro mais comum. As laterais é que ficam à direita ou à esquerda.",
    },
    {
      id: "vistas-ortograficas-q2",
      kind: "mcq",
      prompt: "No 1º diedro, a vista lateral ESQUERDA (peça vista pela esquerda) é desenhada:",
      options: ["à esquerda da frontal", "à direita da frontal", "acima da frontal", "abaixo da frontal"],
      correct: 1,
      explanation:
        "Lado oposto: olhou pela esquerda, desenha à direita. Quem marca \"à esquerda\" aplicou a regra do 3º diedro. As outras duas posições são das vistas superior e inferior.",
    },
    {
      id: "vistas-ortograficas-q3",
      kind: "mcq",
      prompt: "Qual dimensão é comum às vistas superior e lateral?",
      options: ["Largura", "Altura", "Profundidade", "Nenhuma"],
      correct: 2,
      explanation:
        "A superior mostra largura × profundidade, e a lateral mostra profundidade × altura. A profundidade é a dimensão compartilhada, e ela \"gira\" 90° entre as duas, por isso se usa a linha a 45°. Largura é comum à frontal e à superior; altura, à frontal e à lateral.",
    },
    {
      id: "vistas-ortograficas-q4",
      kind: "num",
      prompt: "Num desenho em escala 1:20, um traço mede 35 mm. Qual é a medida real?",
      answer: 700,
      tolerance: 0.001,
      unit: "mm",
      explanation:
        "Real = desenho ÷ escala = 35 × 20 = 700 mm. Quem divide e obtém 1,75 mm leu 1:20 como ampliação. Na redução 1:X, o real é X vezes maior que o desenho.",
    },
    {
      id: "vistas-ortograficas-q5",
      kind: "num",
      prompt: "Um furo de Ø80 mm é desenhado em escala 1:2. Que valor deve ser escrito na cota?",
      answer: 80,
      tolerance: 0.001,
      unit: "mm",
      explanation:
        "A cota é sempre a medida real, qualquer que seja a escala. O traço no papel tem 40 mm, mas a cota é Ø80. Escrever 40 é cotar o desenho, não a peça, e o fabricante faria um furo com metade do tamanho.",
    },
    {
      id: "vistas-ortograficas-q6",
      kind: "mcq",
      prompt: "Uma aresta oculta e uma linha de centro coincidem na mesma posição. O que se desenha?",
      options: ["A linha de centro", "A aresta oculta (tracejada)", "As duas, sobrepostas", "Nenhuma"],
      correct: 1,
      explanation:
        "A prioridade é visível > oculta > linha de centro. A aresta oculta é informação de forma da peça e prevalece sobre o eixo. Desenhar as duas sobrepostas gera um traço ilegível.",
    },
    {
      id: "vistas-ortograficas-q7",
      kind: "mcq",
      prompt: "Para que serve o símbolo do método de projeção na legenda?",
      options: [
        "Indicar a escala do desenho.",
        "Indicar se as vistas estão no 1º ou no 3º diedro, sem o que o desenho é ambíguo.",
        "Indicar que a peça é cilíndrica.",
        "Indicar o material da peça.",
      ],
      correct: 1,
      explanation:
        "O tronco de cone diz como ler a posição das vistas: com a ponta estreita do trapézio apontando para longe dos círculos é 1º diedro; apontando para eles, 3º. Como o símbolo tem círculos, é comum achar que indica peça cilíndrica, mas o cone é só o objeto de exemplo.",
    },
  ],
  problemIds: [],
};
