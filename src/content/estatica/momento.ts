import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "momento",
  title: "Momento de uma força e binários",
  summary: "O momento mede a tendência de uma força girar um corpo em torno de um ponto: M = F·d no plano, M = r × F no espaço.",
  objectives: [
    "Calcular o momento escalar M = F·d identificando o braço de alavanca perpendicular",
    "Determinar o sinal do momento em 2D com a convenção anti-horário positivo",
    "Calcular o momento vetorial M = r × F em 3D pelo determinante",
    "Aplicar o teorema de Varignon somando momentos das componentes",
    "Substituir uma força por um sistema força-binário equivalente em outro ponto",
  ],
  prerequisites: ["vetores-forca"],
  antes: [
    { tema: "Componentes de uma força", lembrete: "Fx = F·cos θ e Fy = F·sen θ, com θ medido do eixo x." },
    { tema: "Distância de um ponto a uma reta", lembrete: "É a medida pela perpendicular, a mais curta. É ela que vira o braço da força." },
    { tema: "Produto vetorial", lembrete: "a × b é perpendicular aos dois, tem módulo |a||b|sen θ, e trocar a ordem troca o sinal." },
  ],
  hook: {
    question: `Para soltar a porca de uma roda, você aplica 200 N na ponta de uma chave de 40 cm, perpendicular à haste. Num segundo momento, você aplica os mesmos 200 N no mesmo ponto, mas puxando a **30° da haste**. Quanto do efeito de giro você perde: pouco (uns 10%) ou muito?`,
    answer: `Perde **metade**. Só a componente perpendicular à haste gira a porca:

$$ M = F\\,d \\operatorname{sen}\\theta = 200 \\cdot 0{,}40 \\cdot \\operatorname{sen} 30^\\circ = 40\\ \\text{N}\\cdot\\text{m} \\quad (\\text{contra } 80\\ \\text{N}\\cdot\\text{m perpendicular})

A intuição de "perder pouco" vem de olhar o cos 30° = 0,87, que é a componente **ao longo** da haste — essa só empurra o eixo, não gira nada.`,
  },
  sections: [
    {
      title: "Momento escalar: força × braço",
      body: `O **momento** (ou torque) de uma força F em relação a um ponto O mede a tendência de girar o corpo em torno de um eixo que passa por O, perpendicular ao plano:

$$ M_O = F\\,d

onde **d** é o **braço de alavanca**: a distância **perpendicular** de O até a **linha de ação** da força. Se a força está aplicada a uma distância r de O, formando ângulo θ com a reta OA:

$$ M_O = F\\,r \\operatorname{sen}\\theta

- Unidade SI: N·m (não confunda com joule, que é energia).
- Se a linha de ação passa por O, d = 0 e M_O = 0.
- Deslizar a força ao longo da sua linha de ação não muda o momento (princípio da transmissibilidade).

**Convenção de sinal em 2D:** anti-horário positivo (+), horário negativo (−), coerente com a regra da mão direita e o eixo +z saindo do plano.`,
      pausa: { pergunta: "Você empurra a porta bem em cima da dobradiça, com toda a força. Qual é o momento em relação à dobradiça?", resposta: "Zero. A linha de ação passa pelo eixo de giro, e o braço vale zero. É por isso que a maçaneta fica longe da dobradiça." },
    },
    {
      title: "Momento vetorial: r × F",
      body: `Em 3D o momento é um vetor perpendicular ao plano formado por r e F:

$$ \\mathbf M_O = \\mathbf r \\times \\mathbf F

onde r é o vetor posição de O até **qualquer ponto** da linha de ação de F. Pelo determinante:

$$ \\mathbf M_O = (r_yF_z - r_zF_y)\\,\\mathbf i + (r_zF_x - r_xF_z)\\,\\mathbf j + (r_xF_y - r_yF_x)\\,\\mathbf k

- Direção: regra da mão direita (dedos de r para F, polegar dá M).
- Módulo: |M_O| = r·F·sen θ = F·d, igual à forma escalar.
- r × F = −F × r: a ordem importa.

**Caso plano:** se r e F estão no plano xy, só sobra a componente z:

$$ M_z = x\\,F_y - y\\,F_x

O sinal de Mz já é o sinal anti-horário positivo.`,
    },
    {
      title: "Teorema de Varignon",
      body: `**O momento de uma força em relação a um ponto é igual à soma dos momentos das suas componentes em relação ao mesmo ponto** (Varignon, 1687). Matematicamente, é a distributividade do produto vetorial:

$$ \\mathbf r \\times (\\mathbf F_1 + \\mathbf F_2) = \\mathbf r \\times \\mathbf F_1 + \\mathbf r \\times \\mathbf F_2

Na prática, isso evita achar o braço d geometricamente. Decomponha F em Fx e Fy, ache o braço de cada componente (normalmente uma coordenada do ponto de aplicação) e some com sinal:

$$ M_O = F_y\\,x - F_x\\,y

Dica de sinal, olhando cada componente separadamente: imagine o corpo preso por um alfinete em O e pergunte para que lado aquela componente giraria.

> Componentes cuja linha de ação passa por O têm momento zero: escolha o ponto de aplicação mais conveniente ao longo da linha de ação.`,
      pausa: { pergunta: "Uma força tem componentes Fx e Fy e age num ponto em cima do eixo x. Qual das duas gira o corpo em torno da origem?", resposta: "Só Fy. A linha de ação de Fx corre pelo próprio eixo x e passa pela origem, com braço zero. Na fórmula, x·Fy − y·Fx com y = 0 deixa só o primeiro termo." },
    },
    {
      title: "Binário",
      body: `Um **binário** é um par de forças de mesmo módulo, mesma direção, sentidos opostos e linhas de ação paralelas separadas por d. A resultante é zero, mas o efeito de giro não:

$$ M = F\\,d

Propriedades essenciais:

- O momento de um binário é o **mesmo em relação a qualquer ponto**: é um **vetor livre**.
- Dois binários são equivalentes se têm o mesmo momento (pode-se trocar F e d desde que F·d se mantenha).
- Binários se somam como vetores: M_R = ΣM.

Exemplos: as duas mãos no volante, a chave em cruz, o torque de um motor transmitido a um eixo.

> Um binário não pode ser equilibrado por uma força isolada, só por outro binário.`,
      pausa: { pergunta: "Um binário de 50 N·m age numa ponta de uma chapa. Em relação à outra ponta, o momento dele é maior, menor ou igual?", resposta: "Igual. A resultante do binário é zero, então mudar o ponto de referência não acrescenta nada: ele vale 50 N·m em relação a qualquer ponto." },
    },
    {
      title: "Sistemas equivalentes",
      body: `Para analisar estruturas é útil substituir um conjunto de forças por um sistema mais simples com o **mesmo efeito externo** (mesma resultante e mesmo momento resultante).

**Mover uma força para outro ponto:** ao transladar F de A para O (fora da sua linha de ação), acrescente um binário:

$$ \\mathbf M = \\mathbf r_{OA} \\times \\mathbf F

**Reduzir um sistema a força-binário em O:**

$$ \\mathbf F_R = \\sum \\mathbf F \\qquad (\\mathbf M_R)_O = \\sum (\\mathbf r \\times \\mathbf F) + \\sum \\mathbf M_{\\text{binários}}

Em 2D, se F_R ≠ 0, o sistema pode ainda ser reduzido a uma **única força** com linha de ação a uma distância d = (M_R)_O / F_R de O.

> É assim que se troca uma carga distribuída por uma força concentrada no centroide, passo usado em todo cálculo de vigas.`,
    },
  ],
  workedExamples: [
    {
      statement: `A força F = 300 i − 400 j N atua no ponto A (2,0; 1,5) m de uma placa. Calcule o momento de F em relação à origem O e a distância perpendicular de O à linha de ação.`,
      steps: [
        `**DCL da placa (só o que interessa):** ponto O na origem; em A, seta com componente de 300 N para a direita e 400 N para baixo. Convenção: anti-horário positivo.`,
        `Momento de Fy = −400 N (braço = x = 2,0 m): força para baixo à direita de O gira no sentido horário ⇒ M = −400·2,0 = −800 N·m.`,
        `Momento de Fx = 300 N (braço = y = 1,5 m): força para a direita acima de O gira no sentido horário ⇒ M = −300·1,5 = −450 N·m.`,
        `Varignon: M_O = −800 − 450 = −1250 N·m. Pela fórmula: x·Fy − y·Fx = 2·(−400) − 1,5·300 = −1250 N·m. As duas coincidem.`,
        `Módulo da força: F = √(300² + 400²) = 500 N.`,
        `Braço de alavanca: d = |M_O|/F = 1250/500 = 2,5 m.`,
      ],
      answer: `M_O = −1250 N·m (1250 N·m no sentido horário); d = 2,5 m.`,
      porque: { pergunta: "Por que as duas componentes deram momento negativo, se uma aponta para a direita e a outra para baixo?", resposta: "Porque o sinal vem do giro, não da seta. A força para baixo, à direita de O, gira o corpo no sentido horário; a força para a direita, acima de O, também. Os dois giros são horários e se somam." },
    },
    {
      statement: `Uma força F = 100 i − 200 j + 300 k N atua no ponto A (2; 0; 1) m. Determine o momento em relação à origem O e seu módulo.`,
      steps: [
        `Vetor posição de O até A: r = 2 i + 0 j + 1 k m.`,
        `Componente x: ry·Fz − rz·Fy = 0·300 − 1·(−200) = 200 N·m.`,
        `Componente y: rz·Fx − rx·Fz = 1·100 − 2·300 = −500 N·m.`,
        `Componente z: rx·Fy − ry·Fx = 2·(−200) − 0·100 = −400 N·m.`,
        `M_O = 200 i − 500 j − 400 k N·m.`,
        `Módulo: |M_O| = √(200² + 500² + 400²) = √450 000 ≈ 670,8 N·m.`,
        `Verificação: M_O·r = 200·2 + 0 + (−400)·1 = 0. O momento é perpendicular a r, como deve ser.`,
      ],
      answer: `M_O = {200 i − 500 j − 400 k} N·m, |M_O| ≈ 670,8 N·m.`,
      porque: { pergunta: "Por que M_O·r = 0 serve de conferência?", resposta: "Porque o produto vetorial é sempre perpendicular aos dois vetores que o formaram, e vetores perpendiculares têm produto escalar zero. Se não desse zero, alguma componente estaria errada." },
    },
  ],
  simulation: {
    id: "momento-forca",
    prompt: `Antes de mexer: com F e d fixos, em que ângulo θ entre a barra e a força o momento é máximo? E se θ = 150°, o momento é maior ou menor que em θ = 30°? Preveja, varie θ e observe o braço de alavanca desenhado. Explique por que θ = 0° e θ = 180° dão momento nulo, e quando o sinal muda.`,
  },
  historia: {
    marcos: [
      { quando: "Século III a.C.", titulo: "A lei da alavanca", texto: "No livro I de *Sobre o equilíbrio dos planos*, Arquimedes demonstra que dois pesos se equilibram quando as distâncias ao apoio são inversamente proporcionais a eles. Dobrar o braço vale por dobrar o peso. Escrita com um produto, é a mesma regra deste tópico: a soma dos momentos é zero." },
      { quando: "Século IV", titulo: "A frase do ponto de apoio", texto: "Papo de Alexandria registra a frase que se atribui a Arquimedes: *dê-me um ponto de apoio, e moverei a Terra*. A conta está certa e tem um preço que a frase não conta: quanto maior o braço, maior o caminho que a mão percorre." },
      { quando: "1638", titulo: "Galileu e a viga na parede", texto: "Galileu já tinha usado a palavra *momento*, em *Le mecaniche*, para o efeito de um peso que também depende da distância. Nas *Duas novas ciências*, ele faz a primeira tentativa de uma teoria das vigas. Errou uma das hipóteses, e a pergunta ficou: quanto o apoio precisa segurar?" },
      { quando: "1687", titulo: "O teorema de Varignon", texto: "Pierre Varignon mostra que o momento de uma força é a soma dos momentos das componentes dela. É o que permite trocar uma distância perpendicular chata de achar por duas contas fáceis, com $F_x$ e $F_y$. É o atalho mais usado deste tópico." },
      { quando: "1878", titulo: "O produto vetorial ganha vida própria", texto: "William Clifford separa, dentro da teoria dos quatérnios, os dois produtos entre vetores. Josiah Willard Gibbs lhes dá a notação usada até hoje. O momento em três dimensões vira uma linha: $\\vec M = \\vec r \\times \\vec F$, com a direção do eixo de giro incluída." },
    ],
    alegorias: [
      { titulo: "A porta e a dobradiça", texto: "Empurre uma porta pela maçaneta: ela abre com um dedo. Empurre a um palmo da dobradiça: é preciso o braço inteiro. Empurre a borda na direção da dobradiça: não abre nunca. São os três casos do momento: braço grande, braço pequeno e braço zero.", ondeFalha: "a porta só gira num eixo, o das dobradiças, e por isso qualquer força nela parece um problema de um número só. Um corpo solto pode girar em torno de qualquer eixo, e aí o momento precisa de direção: é vetor." },
      { titulo: "O volante com duas mãos", texto: "Uma mão sobe, a outra desce, com a mesma força. O volante não vai para lado nenhum e gira. É o binário: resultante zero e momento $F\\,d$. O curioso é que o efeito é o mesmo em qualquer ponto do corpo, porque só a distância entre as mãos conta.", ondeFalha: "no carro, a coluna de direção segura o volante no lugar, então até uma mão só o faz girar. Num corpo livre, uma força sozinha empurra e gira ao mesmo tempo; só o par faz girar sem empurrar." },
    ],
  },
  mindmap: {
    label: "Momento",
    note: "Tendência de girar: força vezes braço perpendicular.",
    children: [
      {
        label: "Escalar M = F·d",
        note: "d é a distância perpendicular até a linha de ação.",
        children: [
          { label: "Anti-horário +", note: "Convenção da mão direita com z saindo do plano." },
          { label: "M = F·r·sen θ", note: "Só a componente perpendicular gira." },
        ],
      },
      {
        label: "Vetorial r × F",
        note: "Determinante; r vai de O a qualquer ponto da linha de ação.",
        children: [{ label: "2D: Mz = x·Fy − y·Fx", note: "Já sai com o sinal correto." }],
      },
      {
        label: "Varignon",
        note: "Momento da soma é a soma dos momentos das componentes.",
      },
      {
        label: "Binário",
        note: "Forças opostas paralelas: M = F·d, vetor livre.",
      },
      {
        label: "Sistemas equivalentes",
        note: "Mover força exige acrescentar binário r × F.",
      },
    ],
  },
  commonMistakes: [
    "Usar como braço a distância até o ponto de aplicação, e não a distância perpendicular à linha de ação.",
    "Usar cos θ no lugar de sen θ quando θ é o ângulo entre a barra e a força.",
    "Esquecer o sinal: somar momentos horários e anti-horários como se tivessem o mesmo sentido.",
    "Inverter a ordem do produto vetorial (F × r), trocando o sinal de todas as componentes.",
    "Transladar uma força para outro ponto sem acrescentar o binário correspondente.",
  ],
  curiosities: [
    "Arquimedes enunciou a lei da alavanca em 'Sobre o equilíbrio dos planos' (século III a.C.); a frase 'dê-me um ponto de apoio e moverei a Terra' é atribuída a ele por autores posteriores, como Papo de Alexandria.",
    "Pierre Varignon apresentou o teorema que leva seu nome em 1687, em 'Projet d'une nouvelle mécanique', mesmo ano em que Newton publicou os Principia.",
    "Maçanetas ficam na borda oposta às dobradiças por causa do braço de alavanca: empurrar uma porta perto da dobradiça exige muito mais força para o mesmo momento.",
    "Torquímetros, usados para apertar parafusos de rodas e cabeçotes de motor, medem diretamente o momento aplicado em N·m — o valor especificado pelo fabricante garante a pré-carga correta no parafuso.",
  ],
  applications: [
    {
      title: "Chave de roda e torquímetro",
      text: `O torque de aperto das porcas de roda de um carro de passeio fica tipicamente na faixa de 80 a 140 N·m. Com uma chave de 40 cm, uma pessoa precisa aplicar entre 200 e 350 N perpendiculares à haste; puxar inclinado exige mais força para o mesmo aperto.`,
    },
    {
      title: "Guindastes e momento de tombamento",
      text: `A capacidade de um guindaste diminui com o raio de operação porque o momento da carga em relação à linha de tombamento (borda das patolas) cresce com a distância. O contrapeso gera o momento oposto; tabelas de carga são, essencialmente, tabelas de momento.`,
    },
    {
      title: "Biomecânica do antebraço",
      text: `O bíceps se insere a poucos centímetros do cotovelo, enquanto a mão fica a cerca de 30 cm. Para equilibrar momentos em torno do cotovelo, a força muscular chega a várias vezes o peso segurado: o corpo troca força por amplitude e velocidade de movimento.`,
    },
  ],
  quiz: [
    {
      id: "momento-q1",
      kind: "num",
      nivel: 1,
      prompt: `Uma força de 80 N é aplicada na extremidade de uma barra de 0,25 m, formando **60° com a barra**. Qual o módulo do momento em relação à outra extremidade?`,
      answer: 17.3205,
      alternativas: ["10√3", "20", "10", "20√3/3"],
      tolerance: 0.01,
      unit: "N·m",
      explanation: "M = F·r·sen θ = 80·0,25·sen 60° = 10√3 N·m (≈ 17 N·m). Responder 10 N·m é usar cos 60°, que dá a componente ao longo da barra (sem efeito de giro). Responder 20 N·m é esquecer o ângulo.",
    },
    {
      id: "momento-q5",
      kind: "mcq",
      nivel: 1,
      prompt: `Uma força vertical **para baixo** atua num ponto **à direita** de O, no mesmo nível horizontal. Pela convenção anti-horário positivo, o momento em relação a O é:`,
      options: [
        "Positivo (anti-horário)",
        "Negativo (horário)",
        "Nulo",
        "Positivo, pois a força é para baixo e o eixo y é para cima",
      ],
      correct: 1,
      explanation: `Imagine um alfinete em O: empurrar para baixo à direita gira o corpo no sentido horário. Pela fórmula, Mz = x·Fy − y·Fx = (+)·(−) − 0 < 0. O distrator "positivo" é o erro de sinal mais frequente; "nulo" acontece só se a força estiver alinhada com O.`,
    },
    {
      id: "momento-q7",
      kind: "mcq",
      nivel: 1,
      prompt: `O que o teorema de Varignon permite fazer?`,
      options: [
        "Transformar um binário em uma única força",
        "Deslizar uma força ao longo da linha de ação sem mudar o momento",
        "Calcular o momento de uma força somando os momentos das suas componentes",
        "Somar módulos de momentos sem considerar o sinal",
      ],
      correct: 2,
      explanation: `Varignon: r × (F₁ + F₂) = r × F₁ + r × F₂, ou seja, momento da resultante = soma dos momentos das componentes. Deslizar a força é o **princípio da transmissibilidade**, outro resultado. Um binário nunca equivale a uma força isolada. Somar sem sinal é erro.`,
    },
    {
      id: "momento-q2",
      kind: "mcq",
      nivel: 2,
      prompt: `Uma força de 500 N tem linha de ação que **passa pelo ponto O**, embora esteja aplicada a 2 m dele. O momento em relação a O é:`,
      options: ["Zero", "1000 N·m", "500 N·m", "Depende do ângulo com o eixo x"],
      correct: 0,
      explanation: `O braço de alavanca é a distância perpendicular de O à linha de ação; se a linha passa por O, d = 0 e M = 0 (r e F são paralelos, r × F = 0). 1000 N·m é o erro de usar a distância ao ponto de aplicação como braço.`,
    },
    {
      id: "momento-q3",
      kind: "num",
      nivel: 2,
      prompt: `A força F = −100 i + 50 j N atua no ponto (3; 2) m. Calcule o momento em relação à origem, com sinal (anti-horário positivo).`,
      answer: 350,
      tolerance: 0.01,
      unit: "N·m",
      explanation: `Mz = x·Fy − y·Fx = 3·50 − 2·(−100) = 150 + 200 = 350 N·m (anti-horário). Responder −50 N·m é esquecer o sinal negativo de Fx (150 − 200). Responder −350 N·m é inverter a ordem do produto (F × r).`,
    },
    {
      id: "momento-q6",
      kind: "num",
      nivel: 2,
      prompt: `Uma força vertical de 200 N para baixo atua em x = 1,5 m (y = 0). Para substituí-la por um sistema força-binário equivalente na origem, qual o momento do binário, com sinal (anti-horário positivo)?`,
      answer: -300,
      tolerance: 0.01,
      unit: "N·m",
      explanation: `M = r × F = x·Fy − y·Fx = 1,5·(−200) = −300 N·m (horário). Na origem fica a força de 200 N para baixo mais esse binário. Responder +300 é errar o sentido; responder 0 é esquecer que mover a força fora da linha de ação exige o binário.`,
    },
    {
      id: "momento-q4",
      kind: "mcq",
      nivel: 3,
      prompt: `Um binário é formado por duas forças de 40 N separadas por 0,5 m. Qual é o momento do binário em relação a um ponto P situado a 3 m das forças?`,
      options: [
        "Zero, porque as forças se anulam",
        "Depende da posição de P",
        "40 N·m",
        "20 N·m, igual para qualquer ponto",
      ],
      correct: 3,
      explanation: `M = F·d = 40·0,5 = 20 N·m, e o momento de um binário é um vetor livre: os termos que dependem da posição de P se cancelam. "Zero" confunde resultante nula com momento nulo. 40 N·m é o erro de tomar d = 0,5 m como braço de **cada** força em relação ao ponto médio (o braço de cada uma é d/2 = 0,25 m).`,
    },
    {
      id: "momento-q8",
      kind: "num",
      nivel: 3,
      prompt: "Uma força de 200 N, dirigida para a direita e 30° abaixo da horizontal, age no ponto (0,3; 0,4) m. Qual é o momento em relação à origem, com sinal (anti-horário positivo)?",
      answer: -99.282,
      alternativas: ["−30 − 40√3", "−30 + 40√3", "−40 − 30√3", "30 + 40√3"],
      unit: "N·m",
      tolerance: 0.005,
      explanation:
        "F = (200·cos 30°; −200·sen 30°) = (100√3; −100) N. M = x·F_y − y·F_x = 0,3·(−100) − 0,4·100√3 = −30 − 40√3 N·m (≈ −99 N·m). As duas parcelas são horárias aqui. Trocar o sinal da segunda dá −30 + 40√3, e trocar o seno pelo cosseno dá −40 − 30√3.",
    },
    {
      id: "momento-q9",
      kind: "num",
      nivel: 4,
      prompt: "Uma viga recebe 5 kN em x = 1 m e 3 kN em x = 4 m, as duas para baixo, e um binário horário de 6 kN·m. Uma única força substitui tudo. Em que x ela age?",
      answer: 2.875,
      unit: "m",
      tolerance: 0.003,
      explanation:
        "R = 8 kN para baixo. Momento em x = 0: 5·1 + 3·4 + 6 = 23 kN·m, horário. Uma força de 8 kN dá esse momento em x = 23/8 = 2,875 m. Sem o binário seria 2,125 m: o binário não muda R, só desloca a linha de ação.",
    },
    {
      id: "momento-q10",
      kind: "num",
      nivel: 4,
      prompt: "Uma força F = (10; 20; −5) N age no ponto (2; 0; 3) m. Qual é o módulo do momento em relação à origem?",
      answer: 82.4621,
      alternativas: ["20√17", "20√14", "5√273", "140"],
      unit: "N·m",
      tolerance: 0.003,
      explanation:
        "M = r × F = (0·(−5) − 3·20; 3·10 − 2·(−5); 2·20 − 0·10) = (−60; 40; 40) N·m, com módulo √6800 = 20√17 N·m (≈ 82). Errar o sinal do −5 dá 20√14, e somar os módulos das componentes dá 140. Multiplicar |r|·|F| dá 5√273 (≈ 83) e quase acerta por acaso: aqui r e F são quase perpendiculares.",
    },
    {
      id: "momento-q11",
      kind: "num",
      nivel: 5,
      prompt: "A mesma força, com momento M = (−60; 40; 40) N·m na origem, age numa peça que só pode girar em torno de um eixo pela origem, na direção (3; 0; 4). Qual é o momento em torno desse eixo, com sinal?",
      answer: -4,
      unit: "N·m",
      tolerance: 0.005,
      explanation:
        "O unitário é (3; 0; 4)/5, e M·u = −36 + 0 + 32 = −4 N·m. O momento total passa de 80 N·m, mas quase todo ele tenta entortar o eixo, e não girar a peça. É por isso que uma chave mal posicionada força o parafuso e não o solta.",
    },
    {
      id: "momento-q12",
      kind: "mcq",
      nivel: 5,
      prompt: "Um sistema qualquer de forças em 3D sempre pode ser trocado por UMA única força equivalente?",
      options: [
        "Sim: basta mover a resultante para o ponto certo, como no plano",
        "Não: em geral sobra um binário paralelo à força, que não some mudando a linha de ação",
        "Sim, desde que a resultante não seja nula",
        "Não: em 3D nem a força resultante existe",
      ],
      correct: 1,
      explanation:
        "No plano, M é perpendicular a R, e deslocar R apaga o binário. Em 3D, M pode ter uma parte paralela a R, e deslocar R só muda a parte perpendicular. O mais simples a que se chega é uma força com um binário no mesmo eixo, como uma chave de fenda que empurra e gira.",
    },
  ],
  problemIds: ["estatica-momento-2d", "estatica-momento-3d", "estatica-tombamento", "estatica-momento-eixo", "estatica-reduzir-sistema"],
};
