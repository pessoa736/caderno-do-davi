import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "perspectivas",
  title: "Perspectivas isométrica e cavaleira",
  summary:
    "A isométrica mostra as três faces com eixos a 120° e mede em verdadeira grandeza ao longo dos eixos; a cavaleira mantém a face frontal sem deformação e recua a profundidade num eixo oblíquo, encurtada conforme o ângulo.",
  objectives: [
    "Montar os eixos isométricos (vertical e dois a 30° da horizontal) e medir só sobre eles ou paralelamente a eles.",
    "Distinguir desenho isométrico (medidas reais) de projeção isométrica (fator ≈ 0,816).",
    "Traçar uma perspectiva cavaleira escolhendo o ângulo do eixo de fuga e o fator de redução correspondente.",
    "Desenhar círculos em perspectiva: elipse inscrita no losango (isométrica) e circunferência real na face frontal (cavaleira).",
    "Decidir qual das duas perspectivas é mais rápida para uma peça dada.",
  ],
  prerequisites: ["vistas-ortograficas"],
  hook: {
    question:
      "Num desenho isométrico de um cubo de 40 mm, a diagonal do quadrado de cima, que na peça mede 40√2 ≈ 56,6 mm, aparece com que tamanho? Igual, maior ou menor que 56,6 mm? E é possível medir essa diagonal com a régua no desenho?",
    answer:
      "Ela **não** aparece com 56,6 mm. A face de cima vira um losango, e as suas duas diagonais saem diferentes: uma horizontal, de 40√3 ≈ 69,3 mm, e uma vertical, de 40 mm. Nenhuma das duas vale 56,6 mm. A regra da isométrica é que só as linhas **paralelas aos eixos** podem ser medidas em verdadeira grandeza (no desenho isométrico). Linhas inclinadas, como diagonais e chanfros, se desenham ligando pontos que foram marcados sobre os eixos, e nunca medindo o comprimento direto.",
  },
  sections: [
    {
      title: "Perspectiva isométrica",
      body: `É uma projeção **axonométrica ortogonal** (NBR 17006) em que os três eixos da peça formam ângulos iguais com o plano do desenho. No papel:

- um eixo **vertical**, para as alturas;
- dois eixos a **30° da horizontal**, para a largura e a profundidade;
- os três eixos ficam a **120°** um do outro.

Arestas paralelas na peça continuam paralelas no desenho: não há ponto de fuga.

**Desenho isométrico × projeção isométrica.** Na projeção verdadeira, toda medida ao longo de um eixo encolhe pelo mesmo fator

$$ k = \\sqrt{2/3} \\approx 0{,}816

Como o fator é igual nos três eixos, na prática ele é ignorado: o **desenho isométrico** usa as medidas reais (fator 1) e sai cerca de 22 % maior (1/0,816 ≈ 1,22) que a projeção, sem mudar a forma. Use o desenho isométrico, salvo se o enunciado pedir a projeção.

> A regra de ouro: **só se mede sobre os eixos ou paralelamente a eles**. Faces inclinadas, chanfros e furos oblíquos se constroem marcando os extremos sobre linhas isométricas e ligando os pontos.`,
    },
    {
      title: "Como traçar uma isométrica",
      body: `1. Trace os três eixos a partir de um canto da peça.
2. Desenhe a **caixa envolvente**: largura × profundidade × altura totais, com linhas finas.
3. Recorte a caixa: marque nas arestas as medidas tiradas das vistas e remova os volumes.
4. Faces inclinadas: marque os pontos de início e fim sobre as arestas da caixa e ligue-os.
5. Reforce as arestas visíveis com linha grossa. Em perspectiva, as arestas ocultas normalmente **não** se desenham.

**Círculos.** Um círculo numa face vira **elipse**. O método de construção usual é a falsa elipse de quatro centros: desenhe o losango isométrico de lado igual ao diâmetro e inscreva a curva tangente aos pontos médios dos lados. No desenho isométrico, o eixo maior dessa elipse mede cerca de 1,22·d, e o menor, cerca de 0,71·d.`,
    },
    {
      title: "Perspectiva cavaleira",
      body: `É uma projeção **oblíqua**: a face **frontal** fica paralela ao papel e aparece em **verdadeira grandeza**, com ângulos retos e círculos verdadeiros. A profundidade recua por um eixo oblíquo, com ângulo α em relação à horizontal.

Como a profundidade em verdadeira grandeza parece exagerada, ela é **reduzida** por um fator que depende de α. A convenção dos livros técnicos brasileiros:

- α = 30°: profundidade × 2/3;
- α = 45°: profundidade × 1/2;
- α = 60°: profundidade × 1/3.

Quanto mais inclinado o eixo de fuga, mais se reduz.

> **Atenção aos nomes.** Na nomenclatura internacional, *cavalier* não reduz a profundidade (fator 1) e *cabinet* reduz à metade. Em português, \"cavaleira\" costuma cobrir as duas, com o fator da tabela acima. Se o enunciado der o fator, use o do enunciado.

**Quando escolher:** a cavaleira é a mais rápida quando a peça tem a forma importante numa face só, com furos, arcos e contornos, porque essa face se desenha como na vista frontal. A isométrica é melhor quando as três faces têm detalhes de mesma importância.`,
    },
    {
      title: "Qual escolher na prova",
      body: `Quando a prova deixa escolher entre isométrica e cavaleira:

- treine antes as duas a partir das **mesmas vistas** e veja em qual você erra menos;
- peça com detalhes concentrados numa face (furos, arcos): **cavaleira**, com essa face de frente;
- peça com detalhes nas três faces, ou só com arestas retas: **isométrica**;
- escolha uma e capriche. Fazer as duas às pressas costuma render menos que uma bem feita.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Uma peça em L tem base 60 (largura) × 40 (profundidade) × 15 (altura) e, sobre o fundo da base, uma parede de 60 × 15 × 45 de altura. Monte o roteiro do desenho isométrico.",
      steps: [
        "Caixa envolvente: 60 no eixo da largura, 40 no da profundidade e 45 de altura (base de 15 + parede de 30 acima dela).",
        "Na aresta vertical da frente, marque a altura da base: 15. Pela marca, trace as linhas isométricas do topo da base até a profundidade 40 − 15 = 25, onde começa a parede.",
        "Do ponto de profundidade 25, suba na vertical até 45: essa é a face da frente da parede.",
        "Ligue os pontos com linhas paralelas aos eixos e apague o volume removido (a frente acima da base).",
        "Todas as medidas foram tomadas sobre os eixos, em verdadeira grandeza (desenho isométrico, fator 1).",
      ],
      answer:
        "Caixa de 60 × 40 × 45, recortada na frente acima de 15 mm de altura até a profundidade de 25 mm. Só se mediu sobre os eixos.",
    },
    {
      statement:
        "Uma placa de 80 × 50 mm, com 30 mm de espessura e um furo de Ø 20 no centro da face frontal, vai ser desenhada em cavaleira a 45°. Quanto mede a profundidade no desenho e como sai o furo?",
      steps: [
        "A face frontal (80 × 50) fica em verdadeira grandeza, com o furo como circunferência real de Ø 20.",
        "A 45°, a profundidade é reduzida à metade: 30 × 1/2 = 15 mm ao longo do eixo oblíquo.",
        "As arestas de trás são cópias da face frontal deslocadas 15 mm a 45°.",
        "A borda de trás do furo também é uma circunferência deslocada 15 mm a 45°; desenha-se só a parte visível.",
        "Por isso a cavaleira é a escolha natural aqui: o furo fica redondo, sem elipse.",
      ],
      answer: "Profundidade de 15 mm no desenho (30 mm reduzidos a 1/2), com o furo em verdadeira grandeza na face frontal.",
    },
  ],
  mindmap: {
    label: "Perspectivas",
    note: "Uma vista só, com as três dimensões.",
    children: [
      {
        label: "Isométrica",
        note: "Axonométrica ortogonal; eixos a 120°.",
        children: [
          { label: "Eixos: vertical e 30°", note: "Mede só sobre os eixos." },
          { label: "Desenho × projeção", note: "Fator 1 × fator 0,816." },
          { label: "Círculo → elipse", note: "Inscrita no losango de lado d." },
        ],
      },
      {
        label: "Cavaleira",
        note: "Oblíqua; frente em verdadeira grandeza.",
        children: [
          { label: "30° → 2/3", note: "Redução da profundidade." },
          { label: "45° → 1/2", note: "A mais usada." },
          { label: "60° → 1/3", note: "Eixo mais inclinado, mais redução." },
        ],
      },
      { label: "Qual escolher", note: "Cavaleira se a forma está numa face só." },
    ],
  },
  commonMistakes: [
    "Medir uma diagonal ou um chanfro direto na isométrica. Só valem medidas sobre os eixos ou paralelas a eles.",
    "Traçar os eixos da isométrica a 45°. São 30° com a horizontal.",
    "Desenhar círculo como círculo numa face da isométrica. Vira elipse.",
    "Na cavaleira, usar a profundidade em verdadeira grandeza com o fator de redução do ângulo escolhido trocado (2/3 é de 30°, e não de 60°).",
    "Desenhar arestas ocultas tracejadas na perspectiva. Em geral elas ficam de fora.",
    "Pôr na face frontal da cavaleira a vista com menos detalhes. A face mais complexa deve ficar de frente.",
  ],
  curiosities: [
    "O fator 0,816 da projeção isométrica é √(2/3): o cosseno do ângulo de cerca de 35,26° entre cada eixo da peça e o plano do desenho quando a diagonal do cubo aponta para o observador.",
  ],
  applications: [
    {
      title: "Catálogos e manuais de montagem",
      text: "Vistas explodidas de manuais de montagem costumam ser isométricas: o leitor reconhece a peça de imediato, e as medidas ao longo dos eixos continuam proporcionais.",
    },
    {
      title: "Esboço rápido em campo",
      text: "Para registrar uma peça com a forma concentrada numa face (flange, engrenagem, chapa furada), a cavaleira à mão livre é o caminho mais rápido: a face frontal sai como numa vista, e a profundidade é só um deslocamento oblíquo.",
    },
    {
      title: "Tubulação (isométricos de tubulação)",
      text: "Em plantas industriais, as linhas de tubulação são documentadas em desenhos isométricos, porque eles mostram as três direções de um trecho de tubo num só desenho.",
    },
  ],
  quiz: [
    {
      id: "perspectivas-q1",
      kind: "mcq",
      prompt: "Na perspectiva isométrica, os dois eixos não verticais formam que ângulo com a horizontal?",
      options: ["30°", "45°", "60°", "120°"],
      correct: 0,
      explanation: "Os eixos ficam a 120° entre si; os dois inclinados ficam a 30° da horizontal. 45° é um ângulo comum da cavaleira.",
    },
    {
      id: "perspectivas-q2",
      kind: "mcq",
      prompt: "Qual medida pode ser tomada com a régua, em verdadeira grandeza, num desenho isométrico?",
      options: [
        "Uma aresta paralela a um dos eixos isométricos.",
        "A diagonal de uma face.",
        "Um chanfro a 45° na peça.",
        "O diâmetro de um furo, medido na elipse.",
      ],
      correct: 0,
      explanation:
        "Só linhas paralelas aos eixos mantêm o tamanho real no desenho isométrico. Diagonais e chanfros se deformam, e o furo vira elipse.",
    },
    {
      id: "perspectivas-q3",
      kind: "num",
      prompt: "Na projeção isométrica verdadeira (fator ≈ 0,816), quanto mede no desenho uma aresta real de 50 mm paralela a um eixo?",
      answer: 40.82,
      unit: "mm",
      tolerance: 0.01,
      explanation: "50 × √(2/3) = 50 × 0,8165 ≈ 40,8 mm. No desenho isométrico comum, a mesma aresta teria 50 mm.",
    },
    {
      id: "perspectivas-q4",
      kind: "mcq",
      prompt: "Qual é a principal característica da perspectiva cavaleira?",
      options: [
        "A face frontal aparece em verdadeira grandeza, e a profundidade recua num eixo oblíquo.",
        "Os três eixos fazem ângulos iguais com o plano do desenho.",
        "As linhas de profundidade convergem para um ponto de fuga.",
        "Todas as faces aparecem deformadas igualmente.",
      ],
      correct: 0,
      explanation:
        "É uma projeção oblíqua com a frente paralela ao papel. Ângulos iguais é a isométrica; ponto de fuga é a perspectiva cônica.",
    },
    {
      id: "perspectivas-q5",
      kind: "num",
      prompt: "Cavaleira a 30°, com a convenção 30° → 2/3. Uma peça com 45 mm de profundidade terá que profundidade no desenho?",
      answer: 30,
      unit: "mm",
      tolerance: 0.01,
      explanation: "45 × 2/3 = 30 mm, medidos sobre o eixo oblíquo a 30°.",
    },
    {
      id: "perspectivas-q6",
      kind: "mcq",
      prompt: "Uma chapa com vários furos e um contorno curvo numa face só. Qual perspectiva é mais rápida e por quê?",
      options: [
        "Cavaleira, com a face furada de frente, porque os furos ficam circulares.",
        "Isométrica, porque todos os furos viram elipses iguais.",
        "Isométrica, porque só ela mostra as três dimensões.",
        "Tanto faz: as duas exigem elipses para os furos.",
      ],
      correct: 0,
      explanation:
        "Na cavaleira a face frontal fica em verdadeira grandeza: os furos são círculos com compasso. A isométrica exige uma elipse para cada furo. As duas mostram as três dimensões.",
    },
    {
      id: "perspectivas-q7",
      kind: "mcq",
      prompt: "No desenho isométrico, um círculo de diâmetro d numa face da peça aparece como:",
      options: [
        "Uma elipse inscrita num losango de lado d.",
        "Um círculo de diâmetro d.",
        "Um círculo de diâmetro 0,816·d.",
        "Uma elipse inscrita num quadrado de lado d.",
      ],
      correct: 0,
      explanation:
        "O quadrado de lado d em volta do círculo vira um losango isométrico de lado d, e o círculo vira a elipse tangente aos lados desse losango.",
    },
  ],
  problemIds: [],
};
