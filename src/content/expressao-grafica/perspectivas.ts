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
  antes: [
    { tema: "Vistas ortográficas", lembrete: "Frontal, superior e lateral dão as medidas. A perspectiva junta as três num desenho só." },
    { tema: "Seno e cosseno de 30°", lembrete: "sen 30° = 1/2 e cos 30° = √3/2: um eixo a 30° sobe metade do que mede." },
    { tema: "Retas paralelas", lembrete: "Arestas paralelas na peça continuam paralelas nestas perspectivas: não há ponto de fuga." },
  ],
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
      pausa: { pergunta: "No desenho isométrico, dá para medir com a régua a diagonal de uma face?", resposta: "Não. Só valem as medidas sobre os três eixos, ou paralelas a eles. A diagonal sai esticada ou encolhida, conforme a direção." },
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
      pausa: { pergunta: "Por que a profundidade é reduzida na cavaleira?", resposta: "Porque em tamanho real ela parece exagerada: um cubo desenhado sem redução parece um bloco comprido. A redução devolve a aparência de cubo." },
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
      porque: { pergunta: "Por que começar pela caixa que envolve a peça?", resposta: "Porque nela todas as arestas estão sobre os eixos e podem ser medidas direto. Os cortes são marcados em cima dessas arestas, e nenhuma linha inclinada precisa ser medida." },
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
      porque: { pergunta: "Por que o furo sai redondo, e não como elipse?", resposta: "Porque a face da frente fica paralela ao papel e aparece em verdadeira grandeza. Na isométrica nenhuma face é paralela ao papel, e todo círculo vira elipse." },
    },
  ],
  simulation: {
    id: "perspectiva-bloco",
    prompt:
      "Em qual dos três desenhos a diagonal da face da frente sai com a medida real? Escolha um antes de olhar os números. Depois compare o furo nos três.",
  },
  historia: {
    marcos: [
      { quando: "Séculos sem regra", titulo: "Três faces a olho", texto: "A isometria existiu por séculos de forma aproximada, sem teoria escrita: quem desenhava inclinava as linhas até a coisa *parecer certa*. Funcionava para mostrar um objeto. Não funcionava para medir nada nele." },
      { quando: "Século XV", titulo: "A máquina em pedaços", texto: "Taccola desenha máquinas com as peças afastadas, na ordem em que se encaixam, e Francesco di Giorgio e Leonardo da Vinci levam a técnica adiante. É a vista explodida dos manuais de montagem de hoje, feita à mão livre." },
      { quando: "1525", titulo: "A perspectiva do pintor não serve", texto: "No *Underweysung der Messung*, Albrecht Dürer ensina a desenhar medindo. Na perspectiva dos pintores, o que está longe encolhe, como no olho. Para uma parede, é realismo. Para uma peça, é um problema: duas arestas iguais saem com tamanhos diferentes." },
      { quando: "Fim do século XVIII", titulo: "Monge é exato e pouco amigável", texto: "Com a geometria descritiva de Gaspard Monge, qualquer peça cabe em duas ou três vistas, com todas as medidas. O preço é a leitura: quem não foi treinado olha três desenhos chatos e não vê o sólido. Faltava uma figura só, que se entendesse de primeira e ainda se medisse." },
      { quando: "1822", titulo: "Farish escreve a isométrica", texto: "William Farish, professor em Cambridge, usava nas aulas modelos de máquinas que precisavam ser remontados toda vez, e desenhava para os ajudantes saberem como. Em *On isometrical perspective* ele publica as regras: os três eixos com a mesma escala, sem distorção óptica. É a isométrica deste tópico." },
    ],
    alegorias: [
      { titulo: "O cubo visto pela quina", texto: "Segure um dado e gire até enxergar três faces iguais, com uma quina apontada para o seu olho. O contorno vira um hexágono, e as três arestas do centro fazem 120° entre si. É a isométrica: nenhum eixo tem privilégio, e por isso os três usam a mesma escala.", ondeFalha: "seu olho está perto, e as arestas do fundo encolhem um pouco. A isométrica supõe que o observador está infinitamente longe: paralelas continuam paralelas, e o fundo tem o mesmo tamanho da frente." },
      { titulo: "Empurrar a folha para trás", texto: "Desenhe a frente da peça em verdadeira grandeza e puxe cada canto para trás, numa mesma direção inclinada. É a cavaleira. É fácil de fazer porque a frente não muda: círculo continua círculo. O que vai para o fundo é encurtado, para não parecer comprido demais.", ondeFalha: "nenhum observador de verdade vê uma face sem deformação e ainda enxerga a lateral. A cavaleira é um acordo útil, e não uma fotografia: por isso o encurtamento é escolhido por convenção." },
    ],
  },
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
      nivel: 1,
      prompt: "Na perspectiva isométrica, os dois eixos não verticais formam que ângulo com a horizontal?",
      options: ["30°", "45°", "60°", "120°"],
      correct: 0,
      explanation: "Os eixos ficam a 120° entre si; os dois inclinados ficam a 30° da horizontal. 45° é um ângulo comum da cavaleira.",
    },
    {
      id: "perspectivas-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual medida pode ser tomada com a régua, em verdadeira grandeza, num desenho isométrico?",
      options: [
        "O diâmetro de um furo, medido na elipse.",
        "A diagonal de uma face.",
        "Um chanfro a 45° na peça.",
        "Uma aresta paralela a um dos eixos isométricos.",
      ],
      correct: 3,
      explanation:
        "Só linhas paralelas aos eixos mantêm o tamanho real no desenho isométrico. Diagonais e chanfros se deformam, e o furo vira elipse.",
    },
    {
      id: "perspectivas-q4",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual é a principal característica da perspectiva cavaleira?",
      options: [
        "As linhas de profundidade convergem para um ponto de fuga.",
        "Os três eixos fazem ângulos iguais com o plano do desenho.",
        "A face frontal aparece em verdadeira grandeza, e a profundidade recua num eixo oblíquo.",
        "Todas as faces aparecem deformadas igualmente.",
      ],
      correct: 2,
      explanation:
        "É uma projeção oblíqua com a frente paralela ao papel. Ângulos iguais é a isométrica; ponto de fuga é a perspectiva cônica.",
    },
    {
      id: "perspectivas-q3",
      kind: "num",
      nivel: 2,
      prompt: "Na projeção isométrica verdadeira (fator √(2/3)), quanto mede no desenho uma aresta real de 50 mm paralela a um eixo?",
      answer: 40.8248,
      alternativas: ["50√6/3", "25√6", "25√3", "50"],
      unit: "mm",
      tolerance: 0.01,
      explanation: "50 × √(2/3) = 50√6/3 mm (≈ 41 mm). No desenho isométrico comum, a mesma aresta teria 50 mm. 25√6 mm é ampliar em vez de reduzir, e 25√3 mm usa o cos 30° no lugar do fator.",
    },
    {
      id: "perspectivas-q5",
      kind: "num",
      nivel: 2,
      prompt: "Cavaleira a 30°, com a convenção 30° → 2/3. Uma peça com 45 mm de profundidade terá que profundidade no desenho?",
      answer: 30,
      unit: "mm",
      tolerance: 0.01,
      explanation: "45 × 2/3 = 30 mm, medidos sobre o eixo oblíquo a 30°.",
    },
    {
      id: "perspectivas-q6",
      kind: "mcq",
      nivel: 2,
      prompt: "Uma chapa com vários furos e um contorno curvo numa face só. Qual perspectiva é mais rápida e por quê?",
      options: [
        "Isométrica, porque todos os furos viram elipses iguais.",
        "Cavaleira, com a face furada de frente, porque os furos ficam circulares.",
        "Isométrica, porque só ela mostra as três dimensões.",
        "Tanto faz: as duas exigem elipses para os furos.",
      ],
      correct: 1,
      explanation:
        "Na cavaleira a face frontal fica em verdadeira grandeza: os furos são círculos com compasso. A isométrica exige uma elipse para cada furo. As duas mostram as três dimensões.",
    },
    {
      id: "perspectivas-q7",
      kind: "mcq",
      nivel: 2,
      prompt: "No desenho isométrico, um círculo de diâmetro d numa face da peça aparece como:",
      options: [
        "Uma elipse inscrita num quadrado de lado d.",
        "Um círculo de diâmetro d.",
        "Um círculo de diâmetro 0,816·d.",
        "Uma elipse inscrita num losango de lado d.",
      ],
      correct: 3,
      explanation:
        "O quadrado de lado d em volta do círculo vira um losango isométrico de lado d, e o círculo vira a elipse tangente aos lados desse losango.",
    },
    {
      id: "perspectivas-q8",
      kind: "num",
      nivel: 3,
      prompt: "No desenho isométrico de um cubo de aresta 50 mm, quanto mede no papel a diagonal maior da face de cima?",
      answer: 86.6025,
      alternativas: ["50√3", "50√2", "50", "100"],
      unit: "mm",
      tolerance: 0.005,
      explanation:
        "A face vira um losango de lado 50 com ângulos de 120° e 60°. A diagonal maior mede 50√3 mm (≈ 87 mm), e a menor, 50 mm. Na peça, a diagonal tem 50√2 mm: linha fora dos eixos não se mede no desenho.",
    },
    {
      id: "perspectivas-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "Duas arestas da peça são paralelas entre si, mas não a nenhum eixo. Uma tem 30 mm e a outra 60 mm. No desenho isométrico elas:",
      options: [
        "continuam paralelas e na proporção 1 : 2, mas não medem 30 e 60 mm.",
        "continuam paralelas e medem 30 e 60 mm.",
        "convergem para um ponto de fuga.",
        "deixam de ser paralelas, porque cada uma se deforma de um jeito.",
      ],
      correct: 0,
      explanation:
        "A projeção é paralela: retas paralelas encolhem ou esticam pelo mesmo fator, então o paralelismo e a proporção ficam. O fator só é 1 nos eixos. Ponto de fuga é da perspectiva cônica.",
    },
    {
      id: "perspectivas-q10",
      kind: "num",
      nivel: 3,
      prompt: "Um bloco de 80 × 50 × 60 mm (largura × altura × profundidade) é desenhado em cavaleira a 45°, com redução de 1/2. Qual é a largura total do desenho no papel?",
      answer: 101.213,
      alternativas: ["80 + 15√2", "80 + 30√2", "95", "110"],
      unit: "mm",
      tolerance: 0.003,
      explanation:
        "A profundidade vira 60 × 1/2 = 30 mm a 45°, que avança 30·cos 45° = 15√2 mm na horizontal. Somada à face da frente: 80 + 15√2 mm (≈ 101 mm). Somar 30 inteiros esquece que o eixo é inclinado, e 30√2 esquece a redução.",
    },
    {
      id: "perspectivas-q11",
      kind: "num",
      nivel: 4,
      prompt: "Uma caixa de 60 × 40 × 30 mm (largura × profundidade × altura) é desenhada em isométrico, com medidas reais nos eixos. Qual é a altura total do desenho no papel?",
      answer: 80,
      unit: "mm",
      tolerance: 0.002,
      explanation:
        "Do vértice mais baixo ao mais alto passa-se pela largura, pela profundidade e pela altura. Os eixos a 30° sobem sen 30° = 1/2 do que andam: 60/2 + 40/2 + 30 = 80 mm. É a conta que diz se o desenho cabe na folha.",
    },
    {
      id: "perspectivas-q12",
      kind: "mcq",
      nivel: 4,
      prompt: "No desenho isométrico de um cubo de arame, os 8 vértices aparecem em só 7 pontos do papel. Quais dois vértices coincidem?",
      options: [
        "Os extremos de uma aresta vertical.",
        "Dois vértices opostos da face de cima.",
        "Os extremos da diagonal do cubo que aponta para quem olha.",
        "Os dois vértices mais afastados na horizontal.",
      ],
      correct: 2,
      explanation:
        "Na isométrica olha-se ao longo da diagonal do cubo, então ela vira um ponto: o vértice da frente em cima cobre o de trás embaixo. Os outros 6 formam um hexágono regular. É por isso que um cubo de arame em isométrica fica ambíguo e as arestas ocultas são deixadas de fora.",
    },
    {
      id: "perspectivas-q13",
      kind: "num",
      nivel: 4,
      prompt: "Um chanfro tira 30 mm de cada uma de duas arestas que saem do mesmo canto. No desenho isométrico, essas arestas formam 120° no papel. Quanto mede no papel a linha do chanfro, que na peça tem 30√2 mm?",
      answer: 51.9615,
      alternativas: ["30√3", "30√2", "30", "60"],
      unit: "mm",
      tolerance: 0.003,
      explanation:
        "Marque 30 mm em cada eixo e ligue os pontos: lado oposto a 120° num triângulo de lados 30 e 30, c = 30√3 mm (≈ 52 mm). Noutro canto, com 60° no papel, o mesmo chanfro mediria 30 mm. Por isso não se mede a linha inclinada: marcam-se os extremos.",
    },
    {
      id: "perspectivas-q14",
      kind: "mcq",
      nivel: 5,
      prompt: "Na PROJEÇÃO isométrica verdadeira (fator 0,816 nos eixos), quanto mede o eixo maior da elipse de um círculo de diâmetro d desenhado numa face do cubo?",
      options: [
        "0,816·d, porque tudo encolhe por esse fator.",
        "d, porque o diâmetro paralelo ao papel não encolhe.",
        "1,22·d, como na elipse do desenho isométrico.",
        "0,707·d, porque a face está inclinada.",
      ],
      correct: 1,
      explanation:
        "O fator 0,816 vale para as direções dos eixos. Em qualquer face há um diâmetro paralelo ao papel, e ele aparece com o tamanho real d. É o eixo maior. No DESENHO isométrico tudo é ampliado por 1/0,816, e aí ele vai a 1,22·d. O eixo menor da projeção é d/√3 ≈ 0,577·d.",
    },
    {
      id: "perspectivas-q15",
      kind: "num",
      nivel: 5,
      prompt: "Uma esfera de Ø 40 mm é apoiada sobre a peça, e o conjunto vai para o DESENHO isométrico (medidas reais nos eixos). Qual é o diâmetro do círculo que representa a esfera?",
      answer: 48.9898,
      alternativas: ["20√6", "40√6/3", "40√3", "40"],
      unit: "mm",
      tolerance: 0.005,
      explanation:
        "Numa projeção ortogonal, o contorno da esfera é um círculo de diâmetro real, 40 mm. O desenho isométrico é essa projeção ampliada por √(3/2), então o círculo tem 40·√(3/2) = 20√6 mm (≈ 49 mm). Com 40 mm, a esfera ficaria pequena demais ao lado da peça.",
    },
  ],
  problemIds: [],
};
