import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "cortes-e-secoes",
  title: "Cortes, Seções e Cotagem",
  summary:
    "Cortar a peça com um plano imaginário mostra o interior sem linhas tracejadas; o corte desenha o material cortado mais o que está atrás, a seção só o material cortado, e a cotagem diz as medidas reais sem ambiguidade.",
  objectives: [
    "Escolher entre corte total, meio corte, corte parcial e corte em desvio conforme a geometria da peça.",
    "Indicar corretamente o plano de corte (traço, setas, letras) e aplicar a hachura.",
    "Reconhecer os elementos que não se cortam longitudinalmente: eixos, nervuras, parafusos, pinos e raios.",
    "Diferenciar corte de seção e escolher entre seção rebatida e seção deslocada.",
    "Aplicar os elementos e os sistemas de cotagem (em série, em paralelo) e prever o acúmulo de tolerâncias.",
  ],
  prerequisites: ["vistas-ortograficas"],
  hook: {
    question:
      "Uma polia tem cubo, quatro nervuras finas ligando o cubo ao aro e um furo central. Você faz um corte total pelo eixo. As nervuras cortadas no sentido do comprimento devem aparecer hachuradas?",
    answer:
      "**Não.** Pela convenção da NBR 17067, nervuras, eixos, parafusos, pinos, chavetas e raios de rodas **não se hachuram** quando o plano de corte passa ao longo do seu comprimento. Se as nervuras fossem hachuradas, o corte daria a falsa impressão de que a polia é um disco maciço. Deixá-las sem hachura mostra que são elementos finos, com vazios entre elas. A hachura serve para dizer \"aqui tem material maciço cortado\", e usá-la em toda parte apaga essa informação.",
  },
  sections: [
    {
      title: "Por que cortar",
      body: `Peças com furos, cavidades e rasgos internos geram tantas **linhas tracejadas** que a vista fica ilegível. O **corte** resolve isso: imagina-se um plano atravessando a peça, remove-se a parte entre o observador e o plano, e desenha-se o que sobrou.

No desenho cortado:

- as superfícies que o plano atravessou recebem **hachura**;
- os contornos que ficaram visíveis passam a ser **contínuos grossos**;
- arestas ocultas atrás do corte, em geral, **não se desenham**.

O corte é imaginário e vale só para aquela vista: nas outras vistas a peça continua inteira.

**Indicação do plano de corte:** linha **traço e ponto fina**, engrossada nas extremidades e nas mudanças de direção, com **setas** indicando o sentido de observação e **letras** (A–A, B–B). A vista cortada recebe o título correspondente, \"CORTE A–A\".`,
    },
    {
      title: "Hachuras e o que não se corta",
      body: `**Hachura** (NBR 17067): linhas **finas**, paralelas, em geral a **45°**, com espaçamento proporcional ao tamanho da área.

- Numa mesma peça, a hachura tem **a mesma direção e o mesmo espaçamento** em todas as áreas cortadas, mesmo separadas.
- **Peças diferentes** num conjunto recebem hachuras em direções ou espaçamentos diferentes.
- A hachura não deve ficar paralela nem perpendicular a contornos principais; se ficar, muda-se o ângulo, por exemplo para 30° ou 60°.
- Áreas muito estreitas, como chapas finas e juntas, podem ser **enegrecidas**.

**Não se hachuram, quando cortados longitudinalmente:** eixos, pinos, parafusos, porcas, rebites, chavetas, esferas, **nervuras**, raios de rodas e dentes de engrenagem. Eles aparecem em vista, mesmo estando no plano de corte. Cortados transversalmente, recebem hachura normalmente.`,
    },
    {
      title: "Tipos de corte",
      body: `- **Corte total:** o plano atravessa a peça inteira. É o mais comum.
- **Meio corte:** para peças **simétricas**. Remove-se só um quarto, e metade da vista fica cortada e metade em vista externa, separadas pela **linha de simetria** (traço e ponto). Mostra o interior e o exterior numa vista só. Na metade não cortada, não se desenham as linhas ocultas.
- **Corte parcial:** só uma região, limitada por uma **linha fina à mão livre** ou em ziguezague. Serve para mostrar um detalhe interno, como um furo ou um rasgo de chaveta, sem cortar a peça toda.
- **Corte em desvio (composto):** o plano muda de direção, em degraus, para passar por elementos que não estão alinhados. A vista é desenhada como se fosse um plano único, sem marcar os degraus na hachura.
- **Corte rebatido (alinhado):** em peças com elementos em ângulo, como furos em flange, parte do plano é girada até o plano principal antes de projetar.`,
    },
    {
      title: "Seções",
      body: `**Corte × seção:**

- **Corte:** mostra o material cortado **e** tudo o que fica visível atrás do plano.
- **Seção:** mostra **só** a superfície cortada, o \"perfil\" da peça naquele ponto.

Seções são ideais para mostrar o perfil de peças longas e de seção constante, como eixos, braços, perfis laminados e nervuras:

- **Seção rebatida:** girada 90° e desenhada **sobre a própria vista**, com contorno em **linha contínua fina**.
- **Seção deslocada (removida):** desenhada **fora** da vista, perto dela ou com identificação A–A, com contorno **grosso**. É preferível quando a rebatida atrapalha a leitura.
- **Seção interrompida:** desenhada numa interrupção da vista, em peças longas.

Uma seção pode ter **escala própria**, por exemplo uma seção A–A em 2:1, desde que indicada.`,
    },
    {
      title: "Cotagem (NBR 17068)",
      body: `**Elementos:** linha de cota (contínua fina, paralela à medida), linhas de chamada ou de extensão (finas, perpendiculares, ultrapassando um pouco a linha de cota, com uma pequena folga em relação à peça), setas ou traços oblíquos nas pontas, e o valor numérico **em milímetros, sem unidade**.

**Regras essenciais:**

- cada medida é cotada **uma única vez**, na vista que melhor mostra o elemento;
- **não se cota aresta oculta**: prefira a vista ou o corte onde ela aparece visível;
- linhas de cota não devem cruzar outras linhas sem necessidade; cotas menores ficam mais perto da peça;
- símbolos: **Ø** diâmetro, **R** raio, **□** quadrado, **SØ** diâmetro esférico.

**Sistemas:**

- **Em série (cadeia):** cada cota parte da anterior. É compacta, mas os erros **se acumulam**: com 3 cotas de ±0,1 mm, a posição final pode variar ±0,3 mm.
- **Em paralelo (por referência):** todas as cotas partem de uma mesma base. Os erros **não se acumulam**: cada posição varia só ±0,1 mm.
- **Combinada** e **por coordenadas**, esta útil para usinagem CNC.

> Na P3 do professor, \"não cotar arestas invisíveis\" é item explícito de correção.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Uma bucha cilíndrica tem diâmetro externo Ø40, diâmetro interno Ø30 e comprimento 50 mm, com um rasgo radial de um lado só. Escolha a representação e calcule a área hachurada de uma seção transversal fora do rasgo.",
      steps: [
        "A peça é de revolução e simétrica em relação ao eixo, com uma cavidade interna (o furo Ø30). Sem corte, o furo vira duas tracejadas na vista frontal.",
        "Como é simétrica, um **meio corte** mostra numa vista só o furo interno (metade cortada) e o exterior com o rasgo (metade em vista).",
        "Indicação: a linha de simetria em traço e ponto separa as metades. Na metade em vista, não se desenham as ocultas.",
        "Seção transversal fora do rasgo: uma **coroa circular**, só o material cortado, com hachura a 45°.",
        "Área = π/4 · (D² − d²) = π/4 · (40² − 30²) = π/4 · 700.",
        "Área ≈ 549,8 mm².",
      ],
      answer: "Meio corte na vista frontal; a seção transversal é uma coroa de ≈ 549,8 mm² hachurada.",
    },
    {
      statement:
        "Uma placa tem três furos ao longo de uma linha. Cotados em série, as cotas são 20, 35 e 15 mm, cada uma com tolerância de ±0,1 mm. Qual é a variação máxima da posição do último furo em relação à borda? E se as cotas forem em paralelo, a partir da borda (20, 55 e 70)?",
      steps: [
        "Em série, a posição do último furo é a soma 20 + 35 + 15 = 70 mm.",
        "Cada cota pode errar até ±0,1 mm, e no pior caso os erros se somam: ±0,1 × 3 = ±0,3 mm.",
        "Em paralelo, a posição 70 é cotada direto da borda, com uma única tolerância de ±0,1 mm.",
        "Conclusão de projeto: se a posição do último furo importa para a montagem (cotagem funcional), cote em paralelo a partir da referência funcional.",
      ],
      answer: "Em série: ±0,3 mm (os erros acumulam). Em paralelo: ±0,1 mm.",
    },
  ],
  mindmap: {
    label: "Cortes e seções",
    note: "Mostrar o interior sem linhas tracejadas.",
    children: [
      {
        label: "Corte",
        note: "Material cortado + o que está atrás.",
        children: [
          { label: "Total, meio, parcial", note: "Meio corte só em peças simétricas." },
          { label: "Em desvio", note: "Plano em degraus por elementos desalinhados." },
          { label: "Indicação A–A", note: "Traço e ponto, setas e letras." },
        ],
      },
      {
        label: "Hachura",
        note: "Finas, 45°, iguais na mesma peça.",
        children: [{ label: "Não se hachuram", note: "Eixos, nervuras, parafusos ao longo." }],
      },
      {
        label: "Seção",
        note: "Só o perfil cortado.",
        children: [
          { label: "Rebatida", note: "Sobre a vista, contorno fino." },
          { label: "Deslocada", note: "Fora da vista, contorno grosso." },
        ],
      },
      {
        label: "Cotagem",
        note: "NBR 17068: medidas reais, uma vez cada.",
        children: [
          { label: "Série × paralelo", note: "Em série, as tolerâncias se somam." },
          { label: "Não cotar oculta", note: "Use a vista ou o corte onde aparece." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Hachurar nervuras, eixos ou parafusos cortados ao longo do comprimento: pela convenção, eles aparecem sem hachura.",
    "Usar hachuras em direções diferentes em áreas da mesma peça; a regra vale para peças diferentes num conjunto.",
    "Fazer meio corte numa peça não simétrica, ou desenhar as linhas ocultas na metade não cortada.",
    "Esquecer as setas e as letras do plano de corte, ou o título \"CORTE A–A\" na vista cortada.",
    "Cotar arestas ocultas, ou cotar a mesma medida em duas vistas (cotagem redundante).",
  ],
  curiosities: [
    "A hachura a 45° tem um motivo prático: dificilmente fica paralela às arestas da peça, quase sempre horizontais e verticais, e assim não se confunde com contornos.",
    "Em desenhos de conjunto, a direção e o espaçamento das hachuras funcionam como um \"código\" visual: dá para seguir uma peça por todo o desenho só pela hachura, mesmo quando ela aparece em vários pedaços.",
    "Na cotagem em série, a pior variação cresce linearmente com o número de cotas. É por isso que a usinagem CNC prefere cotas por coordenadas, todas a partir de um zero de referência.",
  ],
  applications: [
    {
      title: "Desenhos para fabricação",
      text: "O torneiro e o fresador leem o corte para saber profundidades de furos, rebaixos e roscas internas, que numa vista com tracejadas seriam ambíguos. Uma seção deslocada de um eixo mostra de uma vez o rasgo de chaveta e o achatado, e a cotagem em paralelo a partir da face de referência garante as posições que importam para a montagem.",
    },
    {
      title: "P3 em CAD",
      text: "Na terceira avaliação, o desenho precisa de vistas suficientes, ao menos um corte e uma isométrica, cotas sem arestas ocultas e a legenda com o símbolo do diedro. No Fusion, a vista cortada é gerada a partir de uma linha de corte desenhada sobre a vista base. Conferir a hachura, o título A–A e que nenhuma nervura saiu hachurada é responsabilidade de quem desenha.",
    },
  ],
  quiz: [
    {
      id: "cortes-e-secoes-q1",
      kind: "mcq",
      prompt: "Qual é a diferença entre corte e seção?",
      options: [
        "Nenhuma, são sinônimos.",
        "O corte mostra o material cortado e o que está atrás do plano; a seção mostra só a superfície cortada.",
        "A seção mostra o que está atrás do plano; o corte, só a superfície.",
        "O corte é usado em peças cilíndricas e a seção em prismáticas.",
      ],
      correct: 1,
      explanation:
        "A seção é o \"perfil\" isolado; o corte é a vista completa depois de remover a parte da frente. A terceira opção inverte os dois. A quarta inventa um critério pela forma da peça: uma seção serve muito bem para eixos, que são cilíndricos.",
    },
    {
      id: "cortes-e-secoes-q2",
      kind: "mcq",
      prompt: "Quando se usa o meio corte?",
      options: [
        "Em qualquer peça, para economizar tempo.",
        "Em peças simétricas, para mostrar interior e exterior numa só vista.",
        "Quando os elementos internos não estão alinhados.",
        "Para mostrar só um pequeno detalhe interno.",
      ],
      correct: 1,
      explanation:
        "Meio corte exige simetria, porque a outra metade é deduzida dela. Elementos desalinhados pedem corte em desvio. Detalhe pequeno pede corte parcial. A primeira opção ignora a simetria e produziria um desenho que esconde informação.",
    },
    {
      id: "cortes-e-secoes-q3",
      kind: "mcq",
      prompt: "Num corte longitudinal de um conjunto, qual destes elementos NÃO recebe hachura?",
      options: ["O corpo fundido da carcaça", "Uma bucha de bronze", "O eixo que atravessa a carcaça", "A tampa"],
      correct: 2,
      explanation:
        "Eixos cortados ao longo do comprimento não se hachuram: hachurá-los não traz informação, porque são maciços e sem detalhe interno. Carcaça, bucha e tampa são hachuradas, cada uma com direção ou espaçamento próprio, por serem peças diferentes.",
    },
    {
      id: "cortes-e-secoes-q4",
      kind: "num",
      prompt:
        "Qual é a área hachurada (mm²) da seção transversal de um tubo com Ø externo 40 mm e Ø interno 30 mm?",
      answer: 549.78,
      tolerance: 0.005,
      unit: "mm²",
      explanation:
        "A seção é uma coroa: π/4·(40² − 30²) = π/4·700 ≈ 549,8 mm². Quem usa π·(40² − 30²) esqueceu que a fórmula com diâmetro leva /4, e dá 4 vezes mais. Quem calcula π/4·(40 − 30)² subtraiu antes de elevar ao quadrado.",
    },
    {
      id: "cortes-e-secoes-q5",
      kind: "mcq",
      prompt: "Numa mesma peça, duas áreas cortadas e separadas por um furo devem ter hachuras:",
      options: [
        "em direções opostas, para mostrar que são separadas",
        "com a mesma direção e o mesmo espaçamento",
        "uma hachurada e a outra enegrecida",
        "com espaçamentos diferentes",
      ],
      correct: 1,
      explanation:
        "A hachura identifica a peça: mesma peça, mesma hachura. Direções diferentes indicam peças diferentes num conjunto, e usá-las aqui faria o leitor achar que são duas peças.",
    },
    {
      id: "cortes-e-secoes-q6",
      kind: "num",
      prompt:
        "Três cotas em série, cada uma com ±0,2 mm de tolerância, definem a posição de um furo. Qual é a variação máxima, no pior caso, dessa posição?",
      answer: 0.6,
      tolerance: 0.01,
      unit: "± mm",
      explanation:
        "Em série, os erros se somam: 3 × 0,2 = 0,6 mm. Quem responde 0,2 raciocinou como na cotagem em paralelo, em que a posição é cotada direto da referência.",
    },
    {
      id: "cortes-e-secoes-q7",
      kind: "mcq",
      prompt: "Uma seção rebatida é desenhada:",
      options: [
        "fora da vista, com contorno grosso",
        "sobre a própria vista, girada 90°, com contorno em linha contínua fina",
        "numa folha separada",
        "sempre em escala ampliada",
      ],
      correct: 1,
      explanation:
        "Rebatida = girada e desenhada sobre a vista, com contorno fino para não competir com o contorno da peça. Fora da vista e com contorno grosso é a seção deslocada. A escala pode ser própria, mas não precisa ser ampliada.",
    },
  ],
  problemIds: [],
};
