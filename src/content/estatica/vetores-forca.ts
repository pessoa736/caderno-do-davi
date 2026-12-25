import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "vetores-forca",
  title: "Vetores força",
  summary: "Força é vetor: soma-se pela regra do paralelogramo ou, de forma sistemática, por componentes cartesianos.",
  objectives: [
    "Distinguir grandezas escalares de vetoriais em problemas de engenharia",
    "Calcular a resultante de forças coplanares pela lei do paralelogramo e por componentes",
    "Decompor uma força em componentes x, y (e z) escolhendo corretamente seno ou cosseno",
    "Escrever uma força ao longo de um cabo usando o vetor unitário entre dois pontos",
    "Determinar ângulos diretores e a projeção de uma força sobre uma direção via produto escalar",
  ],
  antes: [
    { tema: "Triângulo retângulo", lembrete: "sen = cateto oposto/hipotenusa; cos = cateto adjacente/hipotenusa; tg = oposto/adjacente. E Pitágoras: a² + b² = c²." },
    { tema: "Leis dos cossenos e dos senos", lembrete: "c² = a² + b² − 2ab·cos C, e a/sen A = b/sen B = c/sen C. Valem em qualquer triângulo." },
    { tema: "Ângulos que aparecem sempre", lembrete: "sen 30° = cos 60° = 1/2; sen 45° = cos 45° = √2/2; sen 60° = cos 30° = √3/2." },
    { tema: "Eixos e sinais", lembrete: "O ponto (3; −2) está 3 para a direita e 2 para baixo da origem. O sinal diz o lado." },
  ],
  hook: {
    question: `Duas pessoas puxam uma caixa pelo mesmo ponto, cada uma com 10 N. A força resultante na caixa pode valer **exatamente 10 N**? Faça sua previsão antes de continuar.`,
    answer: `Pode. Forças não se somam como números: o módulo da resultante depende do ângulo entre elas e varia de 0 N (sentidos opostos) a 20 N (mesmo sentido). Com 120° entre as duas forças, a resultante vale exatamente 10 N:

$$ R^2 = 10^2 + 10^2 + 2 \\cdot 10 \\cdot 10 \\cos 120^\\circ = 100 \\;\\Rightarrow\\; R = 10\\ \\text{N}

> Somar módulos (10 + 10 = 20 N) só vale quando as forças são colineares e de mesmo sentido.`,
  },
  sections: [
    {
      title: "Escalares e vetores",
      body: `Um **escalar** fica definido por um número e uma unidade: massa (kg), comprimento (m), tempo (s), temperatura. Um **vetor** precisa de **módulo, direção e sentido** e obedece à regra de soma do paralelogramo: força, posição, velocidade, momento.

Força é vetor. Na Estática ela ainda carrega uma informação extra: o **ponto de aplicação** (ou a linha de ação), que importa quando o corpo pode girar.

- Notação: **F** (vetor) e F (módulo, sempre ≥ 0)
- Unidade SI: newton, 1 N = 1 kg·m/s²
- Peso de uma massa m: W = m·g, com g = 9,81 m/s²

> Erro clássico: tratar módulo como se fosse componente. O módulo nunca é negativo; componentes podem ser.`,
    },
    {
      title: "Lei do paralelogramo",
      body: `Duas forças **F₁** e **F₂** aplicadas no mesmo ponto equivalem a uma resultante **R** dada pela diagonal do paralelogramo formado por elas. Na prática desenha-se o **triângulo de forças** (ponta de uma na cauda da outra) e resolve-se com trigonometria.

Se φ é o ângulo **entre** as duas forças:

$$ R^2 = F_1^2 + F_2^2 + 2\\,F_1F_2 \\cos\\varphi

No triângulo de forças o ângulo interno oposto a R é 180° − φ, por isso a lei dos cossenos aparece com sinal trocado. Para achar a direção, use a lei dos senos:

$$ \\dfrac{F_2}{\\operatorname{sen}\\alpha} = \\dfrac{R}{\\operatorname{sen}(180^\\circ - \\varphi)}

onde α é o ângulo entre R e F₁.

> O método é ótimo para 2 forças; com 3 ou mais, prefira componentes.`,
      pausa: { pergunta: "Duas forças de 10 N agem no mesmo ponto. Qual é o maior e o menor valor que a resultante pode ter?", resposta: "De 0 a 20 N. Dá 20 N quando as duas apontam para o mesmo lado e 0 quando são opostas. Para cada valor no meio existe um ângulo entre elas." },
    },
    {
      title: "Componentes cartesianos em 2D",
      body: `Escolhidos os eixos, toda força vira **F** = Fx **i** + Fy **j**. Se θ é medido a partir do eixo +x no sentido anti-horário:

$$ F_x = F \\cos\\theta \\qquad F_y = F \\operatorname{sen}\\theta

A resultante é a soma das componentes:

$$ R_x = \\sum F_x \\qquad R_y = \\sum F_y
$$ R = \\sqrt{R_x^2 + R_y^2} \\qquad \\theta_R = \\operatorname{atan2}(R_y, R_x)

- O cosseno vai para a componente **adjacente** ao ângulo dado, não "sempre para x". Se o ângulo é medido do eixo y, Fx = F·sen θ.
- Os sinais saem automaticamente quando θ é medido de +x (ex.: cos 135° < 0).
- Use atan2 (ou analise o quadrante): atan(Ry/Rx) sozinho erra o quadrante quando Rx < 0.

> Hábito: desenhe cada força, marque de qual eixo o ângulo foi medido e só depois escolha sen ou cos.`,
      pausa: { pergunta: "Uma força de 100 N faz 30° com o eixo y. A componente em x é 100·cos 30° ou 100·sen 30°?", resposta: "100·sen 30° = 50 N. O cosseno vai para o eixo de onde o ângulo foi medido, que aqui é o y. Desenhe o triângulo antes de escolher." },
    },
    {
      title: "Vetores em 3D: vetor unitário e ângulos diretores",
      body: `Em 3D, **F** = Fx **i** + Fy **j** + Fz **k** e F = √(Fx² + Fy² + Fz²). O **vetor unitário** u = **F**/F tem módulo 1 e carrega só a direção.

Os **ângulos diretores** α, β, γ são os ângulos entre **F** e os eixos +x, +y, +z (entre 0° e 180°):

$$ \\cos\\alpha = \\dfrac{F_x}{F} \\qquad \\cos\\beta = \\dfrac{F_y}{F} \\qquad \\cos\\gamma = \\dfrac{F_z}{F}

$$ \\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma = 1

Força em um cabo que vai de A até B: monte o **vetor posição** r_AB = (xB − xA) **i** + (yB − yA) **j** + (zB − zA) **k**, normalize e multiplique pelo módulo:

$$ \\mathbf F = F\\,\\dfrac{\\mathbf r_{AB}}{|\\mathbf r_{AB}|}

> Cabos só puxam: a força sobre o corpo em A aponta de A para B.`,
    },
    {
      title: "Produto escalar e projeção",
      body: `O **produto escalar** de dois vetores é um escalar:

$$ \\mathbf A \\cdot \\mathbf B = A_xB_x + A_yB_y + A_zB_z = |\\mathbf A|\\,|\\mathbf B| \\cos\\theta

Usos na Estática:

- **Ângulo entre dois vetores** (ex.: entre um cabo e uma barra): θ = arccos(A·B / (|A||B|)).
- **Projeção** de **F** sobre uma direção de vetor unitário u: F∥ = **F**·u. Se for negativa, a componente aponta no sentido oposto de u.
- **Componente perpendicular**: F⊥ = √(F² − F∥²).

Note que i·i = j·j = k·k = 1 e i·j = j·k = k·i = 0, porque os eixos são ortogonais.

> A projeção exige vetor **unitário**. Projetar sobre r sem normalizar multiplica o resultado por |r|.`,
      pausa: { pergunta: "A projeção de uma força sobre uma barra deu −20 N. O que o sinal está dizendo?", resposta: "Que a componente aponta para o lado contrário do vetor unitário escolhido. O tamanho é 20 N; o sinal só informa o sentido." },
    },
  ],
  workedExamples: [
    {
      statement: `Um olhal recebe duas forças no plano: F₁ = 200 N a 30° do eixo +x e F₂ = 150 N a 135° do eixo +x (ângulos anti-horários). Determine o módulo e a direção da resultante.`,
      steps: [
        `**DCL do olhal:** um ponto com duas setas saindo dele, F₁ no 1º quadrante (30°) e F₂ no 2º quadrante (135°). Eixos x horizontal e y vertical.`,
        `Componentes de F₁: F₁x = 200·cos 30° = 173,21 N; F₁y = 200·sen 30° = 100,00 N.`,
        `Componentes de F₂: F₂x = 150·cos 135° = −106,07 N; F₂y = 150·sen 135° = 106,07 N. O sinal negativo de x vem sozinho porque o ângulo foi medido de +x.`,
        `Soma: Rx = 173,21 − 106,07 = 67,14 N; Ry = 100,00 + 106,07 = 206,07 N.`,
        `Módulo: R = √(67,14² + 206,07²) = √46 971 ≈ 216,7 N.`,
        `Direção: θR = atan2(206,07; 67,14) ≈ 71,95°. Rx > 0 e Ry > 0, então R está no 1º quadrante, coerente.`,
      ],
      answer: `R ≈ 216,7 N a 71,95° do eixo +x (anti-horário).`,
      porque: { pergunta: "Por que somar as componentes, em vez de somar direto 200 + 150?", resposta: "Porque as forças apontam para lados diferentes, e parte de uma desfaz parte da outra: em x são 173,21 N para a direita e 106,07 N para a esquerda. Só componentes do mesmo eixo podem ser somadas como números. Por isso R = 216,7 N, e não 350 N." },
    },
    {
      statement: `Um cabo vai do ponto A (0; 0; 6) m, no topo de um mastro, até a âncora B (3; 2; 0) m. A tração no cabo é 500 N. Escreva a força que o cabo exerce sobre o mastro em A como vetor cartesiano e calcule seus ângulos diretores.`,
      steps: [
        `**DCL do topo do mastro:** a força do cabo atua em A e aponta de A para B (o cabo puxa o mastro em direção à âncora).`,
        `Vetor posição: r_AB = (3 − 0) i + (2 − 0) j + (0 − 6) k = 3 i + 2 j − 6 k m.`,
        `Módulo: |r_AB| = √(9 + 4 + 36) = √49 = 7 m.`,
        `Vetor unitário: u = (3/7) i + (2/7) j − (6/7) k. Confira: (9 + 4 + 36)/49 = 1.`,
        `Força: F = 500·u = 214,3 i + 142,9 j − 428,6 k N.`,
        `Ângulos diretores: α = arccos(3/7) ≈ 64,6°; β = arccos(2/7) ≈ 73,4°; γ = arccos(−6/7) ≈ 149,0°. γ > 90° porque a força aponta para baixo (−z).`,
      ],
      answer: `F = {214,3 i + 142,9 j − 428,6 k} N; α ≈ 64,6°, β ≈ 73,4°, γ ≈ 149,0°.`,
      porque: { pergunta: "Por que dividir o vetor posição por 7 antes de multiplicar por 500 N?", resposta: "Porque o vetor posição tem a direção certa, mas mede 7 m. Dividido pelo próprio módulo, ele fica com tamanho 1 e sem unidade: sobra só a direção. Aí multiplicar por 500 N dá uma força de 500 N naquela direção." },
    },
  ],
  simulation: {
    id: "soma-vetores",
    prompt: `Antes de mexer: coloque F₁ = 100 N a 0°. Qual ângulo de F₂ = 100 N deixa a resultante com exatamente 100 N? E qual a anula? Escreva sua previsão, depois teste os ângulos e explique pelo triângulo de forças por que a resultante nunca passa de F₁ + F₂. Por fim, adicione F₃ e observe que a ordem da soma não altera R.`,
  },
  historia: {
    marcos: [
      { quando: "1586", titulo: "Stevin e a corrente de esferas", texto: "O flamengo Simon Stevin imagina uma corrente de esferas apoiada em dois planos inclinados. Se ela andasse sozinha, nunca mais pararia; como isso é impossível, está em equilíbrio. Dali ele tira quanto do peso cada rampa segura. É a base da decomposição de forças: a mesma força, repartida em direções." },
      { quando: "1687", titulo: "A força ganha leis", texto: "Isaac Newton publica os *Principia*, com as leis do movimento. No mesmo ano, Pierre Varignon apresenta o *Projet d'une nouvelle mécanique*. A partir dali força é uma grandeza com tamanho e direção, que muda o movimento dos corpos. O desenho com setas já servia; faltava a álgebra das setas." },
      { quando: "1725", titulo: "Varignon encadeia as setas", texto: "Num livro de Varignon publicado em 1725 aparece o polígono de forças: desenhe uma força na ponta da outra, e o que falta para fechar a figura é a resultante, com o sinal trocado. É a regra da ponta com a cauda deste tópico, feita só com régua." },
      { quando: "1835", titulo: "Bellavitis solta a seta do lugar", texto: "Giusto Bellavitis chama de *equipolentes* dois segmentos com o mesmo tamanho, a mesma direção e o mesmo sentido, onde quer que estejam. Parece detalhe, e é a licença para arrastar vetores no papel antes de somá-los." },
      { quando: "1843", titulo: "Hamilton risca uma ponte", texto: "Em 16 de outubro, passeando por Dublin, William Rowan Hamilton acha a regra de multiplicação dos quatérnios e a grava na pedra da ponte de Brougham. Um quatérnio tem uma parte sem direção e outra com direção. Ele deu nome às duas: *escalar* e *vetor*." },
      { quando: "1878–1885", titulo: "O vetor se separa do quatérnio", texto: "William Clifford simplifica a teoria e separa os dois produtos que ela misturava: o escalar e o vetorial. Em Yale, Josiah Willard Gibbs dá a eles a notação usada até hoje. A partir de meados dos anos 1880, a análise vetorial vai tomando o lugar dos quatérnios." },
    ],
    alegorias: [
      { titulo: "Dois amigos e uma caixa", texto: "Dois amigos puxam a mesma caixa com cordas, cada um para um lado. Ela não vai para nenhum dos dois: vai para o meio, mais perto de quem puxa mais forte. Se eles puxam no mesmo sentido, as forças se somam inteiras; em sentidos opostos, se descontam. A regra do paralelogramo faz essa conta para qualquer ângulo.", ondeFalha: "as cordas só puxam, e um vetor força pode empurrar. Além disso, uma caixa real gira se as cordas não apontam para o mesmo ponto, e a soma de vetores não diz nada sobre isso: é assunto do tópico de momento." },
      { titulo: "Endereço em quarteirões", texto: "Para ir à padaria, você anda 3 quadras para leste e 4 para norte. O caminho direto teria 5. As 3 e as 4 são as componentes, as 5 são o módulo, e quem diz *3 para leste e 4 para norte* já disse o vetor inteiro, sem falar de ângulo.", ondeFalha: "na cidade a ordem das ruas importa, porque há prédios no caminho. Com vetores não importa: 3 e depois 4 dá o mesmo que 4 e depois 3. E as duas componentes agem ao mesmo tempo, não uma depois da outra." },
    ],
  },
  mindmap: {
    label: "Vetores força",
    note: "Força tem módulo, direção, sentido e ponto de aplicação.",
    children: [
      {
        label: "Escalar x vetor",
        note: "Vetores somam pelo paralelogramo, escalares somam como números.",
        children: [
          { label: "Módulo ≥ 0", note: "Componentes podem ser negativas; o módulo não." },
          { label: "Peso W = m·g", note: "Use g = 9,81 m/s²." },
        ],
      },
      {
        label: "Lei do paralelogramo",
        note: "Triângulo de forças + leis dos senos e cossenos.",
        children: [{ label: "0 ≤ R ≤ F₁ + F₂", note: "R depende do ângulo entre as forças." }],
      },
      {
        label: "Componentes",
        note: "Some componentes eixo a eixo e reconstrua R.",
        children: [
          { label: "Fx = F cos θ (θ de +x)", note: "Cosseno vai para o lado adjacente ao ângulo." },
          { label: "θR = atan2(Ry, Rx)", note: "atan2 acerta o quadrante automaticamente." },
        ],
      },
      {
        label: "3D",
        note: "Vetor unitário dá a direção; módulo dá a intensidade.",
        children: [
          { label: "u = r/|r|", note: "Força em cabo: F = F·u de A para B." },
          { label: "cos²α + cos²β + cos²γ = 1", note: "Os três ângulos diretores não são independentes." },
        ],
      },
      {
        label: "Produto escalar",
        note: "A·B = |A||B|cos θ dá ângulo e projeção.",
        children: [{ label: "Projeção F·u", note: "Só vale com u unitário." }],
      },
    ],
  },
  commonMistakes: [
    "Somar módulos de forças não colineares (10 N + 10 N = 20 N) em vez de somar componentes.",
    "Usar sempre Fx = F cos θ, mesmo quando o ângulo foi medido do eixo y; o cosseno vai para a componente adjacente ao ângulo.",
    "Calcular a direção com atan(Ry/Rx) e errar o quadrante quando Rx < 0.",
    "Montar o vetor posição com sinal invertido (A − B em vez de B − A), fazendo o cabo empurrar em vez de puxar.",
    "Projetar uma força sobre um vetor não unitário e obter um valor multiplicado pelo comprimento dele.",
  ],
  curiosities: [
    "Simon Stevin, em 1586 (De Beghinselen der Weeghconst), usou uma corrente de esferas apoiada em planos inclinados — o 'clootcrans' — para argumentar que o movimento perpétuo é impossível e deduzir o equilíbrio no plano inclinado, base da decomposição de forças.",
    "A palavra 'vetor' foi introduzida por William Rowan Hamilton nos anos 1840, no contexto dos quatérnios; a notação moderna com i, j, k e produtos escalar e vetorial foi organizada por Josiah Willard Gibbs e Oliver Heaviside no fim do século XIX.",
    "O sistema de posicionamento por satélite (GPS) resolve, a cada medição, um problema de geometria vetorial em 3D: distâncias a satélites de posição conhecida viram equações em x, y, z (e no erro do relógio).",
  ],
  applications: [
    {
      title: "Estais de torres e mastros",
      text: `Torres de telecomunicação são estaiadas por cabos ancorados no solo. Cada estai aplica uma força F·u_AB no topo; o projeto escolhe as âncoras para que a soma das componentes horizontais se anule e a torre trabalhe só à compressão.`,
    },
    {
      title: "Içamento com lingas",
      text: `Ao içar uma carga com duas lingas presas ao gancho, a força em cada linga depende do ângulo entre elas. Tabelas de fabricantes de cintas reduzem a capacidade de trabalho conforme o ângulo cresce — é a lei do paralelogramo em norma de segurança.`,
    },
    {
      title: "Cargas em ligações de estruturas metálicas",
      text: `Em uma chapa de ligação (gusset) de treliça várias barras chegam em ângulos diferentes. O engenheiro decompõe cada força em componentes para dimensionar parafusos e soldas em cada direção.`,
    },
  ],
  quiz: [
    {
      id: "vetores-forca-q1",
      kind: "mcq",
      nivel: 1,
      prompt: `Duas forças, de 30 N e 40 N, atuam no mesmo ponto e são **perpendiculares** entre si. Qual o módulo da resultante?`,
      options: ["70 N", "50 N", "10 N", "35 N"],
      correct: 1,
      explanation: `Com φ = 90°, cos φ = 0 e R = √(30² + 40²) = √2500 = 50 N. **70 N** é a soma de módulos, que só vale para forças colineares de mesmo sentido. **10 N** seria o caso de sentidos opostos. **35 N** é a média, sem significado físico.`,
    },
    {
      id: "vetores-forca-q2",
      kind: "num",
      nivel: 1,
      prompt: `Uma força de 250 N forma 120° com o eixo +x (medido no sentido anti-horário). Qual sua componente **Fx**, com sinal?`,
      answer: -125,
      tolerance: 0.02,
      unit: "N",
      explanation: `Fx = 250·cos 120° = 250·(−0,5) = −125 N. O sinal negativo indica que a componente aponta para −x (a força está no 2º quadrante). Quem responde +125 N esqueceu o sinal; quem responde ≈ 216,5 N usou o seno (essa é a componente Fy).`,
    },
    {
      id: "vetores-forca-q5",
      kind: "mcq",
      nivel: 1,
      prompt: `Qual é o vetor unitário na direção de r = 3 i + 4 j + 12 k m?`,
      options: [
        "(3 i + 4 j + 12 k)/19",
        "(3 i + 4 j + 12 k)/169",
        "(3 i + 4 j + 12 k)/13",
        "(3 i + 4 j + 12 k)/5",
      ],
      correct: 2,
      explanation: `|r| = √(9 + 16 + 144) = √169 = 13 m, e u = r/|r|. Dividir por 19 é somar as componentes em vez de usar Pitágoras; por 169 é esquecer a raiz; por 5 é usar só x e y (módulo 2D). O resultado é adimensional e tem módulo 1.`,
    },
    {
      id: "vetores-forca-q3",
      kind: "mcq",
      nivel: 2,
      prompt: `Uma força de 100 N aponta para o 1º quadrante formando **30° com o eixo y**. Quais são suas componentes?`,
      options: [
        "Fx = 86,6 N; Fy = 50,0 N",
        "Fx = 50,0 N; Fy = 86,6 N",
        "Fx = 100 N; Fy = 30 N",
        "Fx = 57,7 N; Fy = 115,5 N",
      ],
      correct: 1,
      explanation: `O ângulo é adjacente ao eixo y, então Fy = 100·cos 30° = 86,6 N e Fx = 100·sen 30° = 50,0 N. A primeira alternativa é o erro de usar "x sempre com cosseno" sem olhar de onde o ângulo foi medido. A terceira mistura ângulo com força. A quarta divide pelo cosseno, o que dá componentes maiores que o próprio módulo — impossível.`,
    },
    {
      id: "vetores-forca-q6",
      kind: "num",
      nivel: 2,
      prompt: `A força F = 100 i + 50 j − 20 k N atua sobre um trilho cuja direção é u = 0,6 i + 0,8 j. Qual a componente de F **ao longo do trilho**?`,
      answer: 100,
      tolerance: 0.01,
      unit: "N",
      explanation: `F∥ = F·u = 100·0,6 + 50·0,8 + (−20)·0 = 60 + 40 = 100 N. O trilho está no plano xy, então Fz não contribui. Quem soma as componentes de F (130 N) ou usa o módulo de F (≈ 113,6 N) ignora que a projeção depende da direção.`,
    },
    {
      id: "vetores-forca-q7",
      kind: "mcq",
      nivel: 2,
      prompt: `Duas forças de 6 N e 8 N atuam no mesmo ponto, com ângulo entre elas desconhecido. O que se pode afirmar sobre o módulo R da resultante?`,
      options: ["R = 14 N", "R = 10 N", "R ≥ 14 N", "2 N ≤ R ≤ 14 N"],
      correct: 3,
      explanation: `Pela lei dos cossenos, R varia entre |8 − 6| = 2 N (sentidos opostos) e 8 + 6 = 14 N (mesmo sentido). R = 10 N só ocorre a 90°; R = 14 N só se colineares. R ≥ 14 N violaria a desigualdade triangular.`,
    },
    {
      id: "vetores-forca-q4",
      kind: "num",
      nivel: 3,
      prompt: `Uma força tem cos α = 0,5 e cos β = 0,5, com componente z **positiva**. Qual o ângulo diretor γ?`,
      answer: 45,
      tolerance: 0.01,
      unit: "°",
      explanation: `cos²γ = 1 − 0,25 − 0,25 = 0,5, então cos γ = +0,707 (Fz > 0) e γ = 45°. Se Fz fosse negativa, γ = 135°. Responder 60° é supor que os três ângulos são iguais aos dados; responder 0° é esquecer de tirar a raiz.`,
    },
    {
      id: "vetores-forca-q8",
      kind: "num",
      nivel: 3,
      prompt: "Duas forças, de 300 N e 500 N, atuam num ponto com 60° entre elas. Qual é o módulo da resultante?",
      answer: 700,
      unit: "N",
      tolerance: 0.002,
      explanation:
        "R² = 300² + 500² + 2·300·500·cos 60° = 490 000, e R = 700 N. Com o ângulo entre os vetores, o sinal é de mais. Usar a lei dos cossenos com −2ab·cos 60° dá 436 N, que é o módulo da diferença, e não da soma.",
    },
    {
      id: "vetores-forca-q9",
      kind: "num",
      nivel: 4,
      prompt: "Uma argola recebe 400 N a 20° acima da horizontal. Que força (módulo) é preciso acrescentar para a resultante ser 900 N, exatamente horizontal?",
      answer: 541.7,
      unit: "N",
      tolerance: 0.005,
      explanation:
        "A força que falta é a resultante menos a que já existe: x: 900 − 400·cos 20° = 524,1 N; y: 0 − 400·sen 20° = −136,8 N. Módulo: √(524,1² + 136,8²) ≈ 541,7 N, para baixo da horizontal. Fazer 900 − 400 = 500 trata vetores como números.",
    },
    {
      id: "vetores-forca-q10",
      kind: "mcq",
      nivel: 4,
      prompt: "Uma força F é decomposta, pela lei do paralelogramo, em duas direções u e v que NÃO são perpendiculares. A componente de F em u e a projeção F·u:",
      options: [
        "são diferentes: só coincidem quando u e v são perpendiculares",
        "são sempre iguais: componente e projeção são sinônimos",
        "são iguais se u e v forem unitários",
        "são diferentes só quando F fica fora do ângulo entre u e v",
      ],
      correct: 0,
      explanation:
        "As componentes são os lados do paralelogramo: somadas, devolvem F, e a de u depende de quem é v. A projeção é a sombra de F em u, F·cos θ, e não depende de v. Com direções oblíquas, somar as duas projeções não devolve F.",
    },
    {
      id: "vetores-forca-q11",
      kind: "num",
      nivel: 5,
      prompt: "Uma força de 500 N puxa um bote a 30° da margem. Uma segunda força deve deixar a resultante paralela à margem. Qual é o menor módulo que ela pode ter?",
      answer: 250,
      unit: "N",
      tolerance: 0.002,
      explanation:
        "Ela só precisa anular a parte perpendicular à margem: 500·sen 30° = 250 N. Qualquer outra direção tem essa mesma parte perpendicular e mais uma parte ao longo da margem, então é maior. No desenho, é o menor segmento entre a ponta de F₁ e uma reta: a perpendicular.",
    },
    {
      id: "vetores-forca-q12",
      kind: "num",
      nivel: 5,
      prompt: "Uma força de 140 N age de A(1; 2; 3) m para B(3; 5; 9) m. Qual é o módulo da componente dela PERPENDICULAR a um eixo de direção (1; 2; 2)?",
      answer: 42.69,
      unit: "N",
      tolerance: 0.005,
      explanation:
        "AB = (2; 3; 6), com módulo 7: F = 20·(2; 3; 6) = (40; 60; 120) N. O eixo unitário é (1; 2; 2)/3, e F∥ = (40 + 120 + 240)/3 = 133,3 N. F⊥ = √(140² − 133,3²) ≈ 42,7 N. Esquecer de dividir por 3 dá F∥ = 400 N, maior que a própria força: é o aviso de que o vetor não era unitário.",
    },
  ],
  problemIds: ["estatica-resultante-forcas", "estatica-forca-no-cabo", "estatica-paralelogramo", "estatica-projecao", "estatica-resultante-estais"],
};
