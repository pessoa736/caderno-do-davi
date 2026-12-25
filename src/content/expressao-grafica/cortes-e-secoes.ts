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
    "Cotar arcos, ângulos, chanfros e furos repetidos, e calcular a folga de um encaixe pelas tolerâncias.",
  ],
  prerequisites: ["vistas-ortograficas"],
  antes: [
    { tema: "Tipos de linha", lembrete: "Contínua grossa é aresta visível; tracejada, aresta escondida; traço e ponto, eixo; contínua fina, cota e hachura." },
    { tema: "Área do círculo pelo diâmetro", lembrete: "A = π·d²/4. A coroa é a diferença de dois círculos: π·(D² − d²)/4." },
    { tema: "Tolerância", lembrete: "30 ±0,1 aceita qualquer medida entre 29,9 e 30,1." },
  ],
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
      pausa: { pergunta: "Num corte, duas áreas da mesma peça estão com hachuras em direções diferentes. Está certo?", resposta: "Não. A mesma peça tem sempre a mesma hachura, mesmo em pedaços separados. Direção diferente quer dizer outra peça." },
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
      pausa: { pergunta: "Corte e seção passam pelo mesmo plano. O que o corte mostra a mais?", resposta: "O que fica visível atrás do plano. A seção mostra só a fatia, o material que o plano tocou." },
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

> Em paralelo, a posição de cada elemento fica precisa, mas a **distância entre dois deles** junta as duas tolerâncias. Se é essa distância que importa na montagem, cote-a direto.`,
      pausa: { pergunta: "Por que não cotar a mesma medida em duas vistas, para garantir?", resposta: "Porque, se o projeto mudar, alguém corrige uma e esquece a outra, e o desenho passa a dizer duas coisas. Cada medida aparece uma vez só, na vista que melhor a mostra." },
    },
    {
      title: "Cotagem: casos especiais e tolerâncias",
      body: `**Casos especiais:**

- **Arcos:** cota de raio, com **R** antes do valor. Se o centro cai fora do desenho, a linha de cota é quebrada e aponta para o lado do centro.
- **Ângulos:** a linha de cota é um arco com centro no vértice, e o valor leva o símbolo de grau.
- **Chanfros de 45°:** numa cota só, como 2 × 45°. Com outro ângulo, cotam-se o ângulo e uma das medidas.
- **Furos iguais:** cota-se um e indica-se quantos são, como 4 × Ø8. Se estão igualmente espaçados numa circunferência, cota-se também o diâmetro dela.
- **Espaço curto:** as setas vão por fora, apontando para dentro, ou viram traços oblíquos.
- **Meia vista ou meio corte de peça simétrica:** a linha de cota passa um pouco do eixo e tem seta de um lado só, mas o valor é o **total**.
- **Cota de referência:** entre parênteses, como (25). Ajuda quem lê, não é conferida e não leva tolerância.

**Tolerância** é quanto a medida real pode se afastar da nominal:

- afastamentos simétricos, 50 ±0,1, ou não, 50 +0,2/−0,1, que aceita de 49,9 a 50,2;
- a tolerância é a diferença entre o maior e o menor valor aceitos: 0,3 mm no segundo caso;
- no sistema ISO, letra **maiúscula** para o furo e **minúscula** para o eixo, com um número para o grau: Ø50 H7/g6. Para esse diâmetro, H7 é +0,025/0 e g6 é −0,009/−0,025 mm.

$$ \\text{folga}_{\\text{máx}} = \\text{furo}_{\\text{máx}} - \\text{eixo}_{\\text{mín}} \\qquad \\text{folga}_{\\text{mín}} = \\text{furo}_{\\text{mín}} - \\text{eixo}_{\\text{máx}}

Folga mínima positiva é ajuste com folga (o eixo gira). Se as duas saem negativas, é ajuste com interferência (entra à força). Uma de cada sinal é ajuste incerto.

**Cadeia fechada:** não cote todos os trechos em série **e** o total. Um trecho sempre fica livre, ou vira cota de referência, porque é nele que os erros dos outros aparecem.`,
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
      porque: { pergunta: "Por que meio corte, e não corte total?", resposta: "Porque o rasgo está por fora e de um lado só. O corte total mostraria o furo, mas tiraria o exterior. Como a peça é simétrica, metade da vista basta para o furo, e a outra metade mostra o rasgo." },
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
      porque: { pergunta: "Por que em série os erros se somam, e em paralelo não?", resposta: "Porque em série cada cota começa onde a anterior terminou e leva junto o erro dela. Em paralelo todas começam na mesma borda, e cada posição carrega só a própria tolerância." },
    },
  ],
  simulation: {
    id: "corte-bucha",
    prompt:
      "No meio corte da bucha, que parte do desenho vai receber hachura? E na polia, as nervuras são hachuradas no corte total? E na seção A–A passando por elas?",
  },
  historia: {
    marcos: [
      { quando: "Século XV", titulo: "Taccola abre a máquina", texto: "O engenheiro italiano Taccola (1382–1453) desenha mecanismos com um pedaço da parede retirado, para mostrar o que acontece dentro. É o começo do desenho em corte. A pergunta é a mesma de hoje: como mostrar o interior sem um emaranhado de linhas tracejadas?" },
      { quando: "Fim do século XV", titulo: "Francesco di Giorgio e Leonardo", texto: "Francesco di Giorgio (1439–1502) e Leonardo da Vinci (1452–1519) aperfeiçoam o corte e a vista explodida. O corte passa a ser uma escolha: retira-se só o que atrapalha, e o que sobra continua inteiro. A mesma liberdade existe no meio-corte e no corte parcial." },
      { quando: "1525", titulo: "Medir é parte do desenho", texto: "Albrecht Dürer publica o *Underweysung der Messung*, sobre a arte de medir com régua e compasso. A ideia de que um desenho serve para tirar medidas, e não só para olhar, é o que separa um desenho técnico de uma ilustração. A cotagem nasce dessa exigência." },
      { quando: "Fim do século XVIII", titulo: "O plano que corta tem método", texto: "A geometria descritiva de Gaspard Monge trata planos e sólidos com régua e compasso, inclusive a figura que aparece quando um atravessa o outro. O corte deixa de ser um recurso de artista e passa a ter construção exata." },
      { quando: "1822", titulo: "Desenhar para montar", texto: "Em Cambridge, William Farish desenha as máquinas das suas aulas para que os ajudantes consigam remontá-las. É o papel do desenho de conjunto: cada peça identificada, na posição em que trabalha. No corte de um conjunto, é a hachura que faz essa separação." },
      { quando: "2022", titulo: "A norma das cotas e das tolerâncias", texto: "A ABNT publica a NBR 17068, com os requisitos para representar dimensões e tolerâncias. Nenhuma peça sai com a medida exata; a norma diz como escrever quanto ela pode errar. É o assunto da última seção deste tópico." },
    ],
    alegorias: [
      { titulo: "O bolo recheado", texto: "De fora, o bolo não conta quantas camadas tem. Corte uma fatia, tire e olhe a face: as camadas aparecem. A hachura marca exatamente onde a faca passou. O que está atrás da fatia e não foi cortado aparece sem hachura.", ondeFalha: "na cozinha o bolo fica cortado. No desenho a peça continua inteira: o corte é imaginado para uma vista só, e as outras mostram a peça completa. E a norma ainda manda não hachurar nervuras, coisa que nenhuma faca respeitaria." },
      { titulo: "A corrente de clipes", texto: "Junte dez clipes, cada um com um erro de 0,1 mm. No pior caso, a corrente erra 1 mm. É a cotagem em série: os erros se somam. Se cada ponto for medido a partir da mesma ponta, nenhum erro passa de 0,1 mm: é a cotagem em paralelo.", ondeFalha: "com clipes de verdade os erros costumam se compensar em parte. A conta do pior caso supõe todos errando para o mesmo lado, e é essa que se usa quando a peça precisa encaixar sempre." },
    ],
  },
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
          { label: "Tolerância e folga", note: "Furo menos eixo, no pior caso." },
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
    "Fechar a cadeia: cotar todos os trechos em série e também o total. Uma das cotas sobra, e as tolerâncias se contradizem.",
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
      title: "Desenho de fabricação em CAD",
      text: "Um desenho de fabricação completo costuma ter vistas suficientes, ao menos um corte e uma isométrica, cotas sem arestas ocultas e a legenda com o símbolo do diedro. No Fusion, a vista cortada é gerada a partir de uma linha de corte desenhada sobre a vista base. Conferir a hachura, o título A–A e que nenhuma nervura saiu hachurada é responsabilidade de quem desenha.",
    },
  ],
  quiz: [
    {
      id: "cortes-e-secoes-q1",
      kind: "mcq",
      nivel: 1,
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
      nivel: 1,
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
      id: "cortes-e-secoes-q5",
      kind: "mcq",
      nivel: 1,
      prompt: "Numa mesma peça, duas áreas cortadas e separadas por um furo devem ter hachuras:",
      options: [
        "em direções opostas, para mostrar que são separadas",
        "com espaçamentos diferentes",
        "uma hachurada e a outra enegrecida",
        "com a mesma direção e o mesmo espaçamento",
      ],
      correct: 3,
      explanation:
        "A hachura identifica a peça: mesma peça, mesma hachura. Direções diferentes indicam peças diferentes num conjunto, e usá-las aqui faria o leitor achar que são duas peças.",
    },
    {
      id: "cortes-e-secoes-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "Num corte longitudinal de um conjunto, qual destes elementos NÃO recebe hachura?",
      options: ["O corpo fundido da carcaça", "Uma bucha de bronze", "O eixo que atravessa a carcaça", "A tampa"],
      correct: 2,
      explanation:
        "Eixos cortados ao longo do comprimento não se hachuram: hachurá-los não traz informação, porque são maciços e sem detalhe interno. Carcaça, bucha e tampa são hachuradas, cada uma com direção ou espaçamento próprio, por serem peças diferentes.",
    },
    {
      id: "cortes-e-secoes-q4",
      kind: "num",
      nivel: 2,
      prompt:
        "Qual é a área hachurada da seção transversal de um tubo com Ø externo 40 mm e Ø interno 30 mm?",
      answer: 549.779,
      alternativas: ["175π", "700π", "25π", "400π"],
      tolerance: 0.005,
      unit: "mm²",
      explanation:
        "A seção é uma coroa: π/4·(40² − 30²) = π/4·700 = 175π mm² (≈ 550 mm²). Quem usa π·(40² − 30²) esqueceu que a fórmula com diâmetro leva /4, e acha 700π, 4 vezes mais. Quem calcula π/4·(40 − 30)² subtraiu antes de elevar ao quadrado, e acha 25π.",
    },
    {
      id: "cortes-e-secoes-q6",
      kind: "num",
      nivel: 2,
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
      nivel: 2,
      prompt: "Uma seção rebatida é desenhada:",
      options: [
        "fora da vista, com contorno grosso",
        "sempre em escala ampliada",
        "numa folha separada",
        "sobre a própria vista, girada 90°, com contorno em linha contínua fina",
      ],
      correct: 3,
      explanation:
        "Rebatida = girada e desenhada sobre a vista, com contorno fino para não competir com o contorno da peça. Fora da vista e com contorno grosso é a seção deslocada. A escala pode ser própria, mas não precisa ser ampliada.",
    },
    {
      id: "cortes-e-secoes-q8",
      kind: "mcq",
      nivel: 3,
      prompt: "Uma placa tem dois furos passantes que não ficam no mesmo plano paralelo à vista frontal. Como mostrar os dois numa vista só?",
      options: [
        "Meio corte: cada metade mostra um furo.",
        "Corte em desvio, passando pelos dois, com uma linha contínua no lugar do degrau.",
        "Corte em desvio, passando pelos dois, sem desenhar o degrau do plano na vista cortada.",
        "Corte total pelo furo maior, com o menor tracejado.",
      ],
      correct: 2,
      explanation:
        "O plano muda de direção para passar pelos dois furos, e a vista é desenhada como se ele fosse um só. O degrau é do plano imaginário, não da peça: uma linha ali seria uma aresta que não existe. O meio corte pede simetria.",
    },
    {
      id: "cortes-e-secoes-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "Num meio corte, que linha separa a metade cortada da metade em vista externa?",
      options: [
        "Traço e ponto fina, a linha de simetria.",
        "Contínua grossa, a aresta deixada pelo corte.",
        "Contínua fina à mão livre.",
        "Tracejada.",
      ],
      correct: 0,
      explanation:
        "O quarto removido é imaginário, então não fica aresta: a separação é a própria linha de simetria. Contínua grossa diria que a peça tem um canto ali. A linha à mão livre limita o corte parcial.",
    },
    {
      id: "cortes-e-secoes-q10",
      kind: "num",
      nivel: 3,
      prompt: "Um eixo tem três trechos cotados em série: 20 ±0,1, 35 ±0,2 e 15 ±0,1 mm. Quanto pode variar, para mais ou para menos, o comprimento total no pior caso?",
      answer: 0.4,
      tolerance: 0.005,
      unit: "± mm",
      explanation:
        "Em série os desvios se somam: 0,1 + 0,2 + 0,1 = ±0,4 mm. Tomar só a maior tolerância (0,2) ignora que os três trechos podem errar para o mesmo lado.",
    },
    {
      id: "cortes-e-secoes-q11",
      kind: "num",
      nivel: 4,
      prompt: "Uma peça tem o total cotado, 100 ±0,2 mm, e dois trechos cotados, 40 ±0,1 e 35 ±0,1 mm. O terceiro trecho não leva cota. Qual é o maior valor que ele pode ter?",
      answer: 25.4,
      tolerance: 0.001,
      unit: "mm",
      explanation:
        "O trecho sem cota é o que sobra. Ele é máximo quando o total está no máximo e os outros no mínimo: 100,2 − 39,9 − 34,9 = 25,4 mm. O nominal é 25, com ±0,4: o trecho livre junta todas as folgas, e por isso deve ser o menos importante.",
    },
    {
      id: "cortes-e-secoes-q12",
      kind: "mcq",
      nivel: 4,
      prompt: "Uma barra de 60 mm tem três trechos de 20 mm. O desenho cota os três trechos em série e também o total, tudo com ±0,1 mm. Qual é o problema?",
      options: [
        "As quatro cotas se contradizem: os três trechos deixam o total variar ±0,3, e ele pede ±0,1.",
        "Nenhum: quanto mais cotas, mais segura fica a fabricação.",
        "Só falta indicar a unidade em cada cota.",
        "O total deveria ter tolerância menor que a dos trechos.",
      ],
      correct: 0,
      explanation:
        "É a cadeia fechada: uma das quatro cotas sobra. Uma barra com os três trechos dentro da tolerância pode sair com 60,3 e ser recusada pelo total. A saída é cotar o total e dois trechos e deixar o terceiro livre, ou entre parênteses, como cota de referência.",
    },
    {
      id: "cortes-e-secoes-q13",
      kind: "mcq",
      nivel: 4,
      prompt: "Um conjunto tem eixo, chaveta, polia com quatro nervuras e parafuso de fixação. No corte longitudinal que passa pelo eixo, o que é hachurado?",
      options: [
        "O cubo, o aro e as nervuras da polia.",
        "Só o cubo e o aro da polia.",
        "A polia inteira, a chaveta e o parafuso.",
        "Tudo que o plano atravessa.",
      ],
      correct: 1,
      explanation:
        "Eixo, chaveta, parafuso e nervuras cortados ao comprido ficam sem hachura. Sobram o cubo e o aro. Hachurar as nervuras faria a polia parecer um disco maciço, e essa é a opção que mais engana, porque a nervura é da mesma peça que o cubo e o aro.",
    },
    {
      id: "cortes-e-secoes-q14",
      kind: "num",
      nivel: 5,
      prompt: "A distância entre dois furos precisa ficar em 50 ±0,15 mm. O desenho cota os furos em paralelo a partir da borda: 30 ±t e 80 ±t. Qual é o maior t que garante a exigência?",
      answer: 0.075,
      tolerance: 0.002,
      unit: "mm",
      explanation:
        "A distância é a diferença das duas cotas, e no pior caso um furo erra para um lado e o outro para o outro: variação de 2t. Então 2t ≤ 0,15 e t ≤ 0,075 mm. Em paralelo a posição de cada furo não acumula erro, mas a distância ENTRE eles junta duas tolerâncias.",
    },
    {
      id: "cortes-e-secoes-q15",
      kind: "mcq",
      nivel: 5,
      prompt: "Dois furos de uma tampa encaixam em dois pinos fixos da caixa. A posição do par em relação à borda quase não importa. Qual é a melhor cotagem?",
      options: [
        "Em série desde a borda, passando por todos os elementos até chegar aos furos.",
        "Os dois a partir da borda, em paralelo, porque em paralelo o erro não se acumula.",
        "Um furo a partir da borda e a distância entre os dois cotada direto, com tolerância apertada.",
        "Por coordenadas a partir do canto, porque a máquina CNC não erra.",
      ],
      correct: 2,
      explanation:
        "Cotagem funcional: a cota vai na medida de que a montagem depende, aqui a distância entre os furos. Em paralelo a partir da borda, essa distância junta duas tolerâncias, e cada furo teria de ser feito com o dobro do capricho. Por coordenadas acontece o mesmo.",
    },
  ],
  problemIds: [],
};
