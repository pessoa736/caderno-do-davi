import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "produto-inercia",
  title: "Produto de inércia e eixos principais",
  summary:
    "O produto de inércia I_xy = ∫ x·y dA mede a assimetria da área em relação aos eixos. Com ele giram-se os eixos e acham-se os eixos principais, onde I é máximo e mínimo.",
  objectives: [
    "Calcular o produto de inércia por integração e por partes, com o sinal correto",
    "Aplicar Steiner ao produto de inércia: I_xy = Ī_xy + A·d_x·d_y, com sinais",
    "Reconhecer quando I_xy = 0 (simetria) e usar I_xy² ≤ I_x·I_y como conferência",
    "Calcular I_u, I_v e I_uv para eixos girados de θ",
    "Determinar eixos principais, I_máx e I_mín, e ler o círculo de Mohr de inércia",
  ],
  prerequisites: ["momento-inercia"],
  antes: [
    { tema: "Momento de inércia e Steiner", lembrete: "I = Ī + A·d², com Ī em torno do centroide." },
    { tema: "Quadrantes", lembrete: "No I, x e y são positivos; no II, só x é negativo; no III, os dois; no IV, só y. O produto x·y é positivo no I e no III." },
    { tema: "Ângulo dobrado", lembrete: "cos 2θ = cos²θ − sen²θ, e sen 2θ = 2·sen θ·cos θ." },
    { tema: "Arco-tangente com quadrante", lembrete: "atan2(y, x) olha o sinal dos dois números e devolve o ângulo no quadrante certo; atan(y/x) não." },
  ],
  hook: {
    question: `Uma cantoneira (perfil em L de abas iguais) é apoiada nas duas pontas com uma aba na vertical e recebe uma carga vertical no meio do vão, passando pelo centroide. Ela vai fletir só para baixo, ou também para o lado?`,
    answer: `**Também para o lado.** Numa cantoneira de abas iguais, os eixos principais de inércia estão **a 45°** das abas, e a carga vertical não está alinhada com nenhum deles. Nos eixos horizontal e vertical o produto de inércia I_xy não é zero, e ele acopla as duas direções: a flexão vertical gera flecha horizontal. (Na prática ainda há torção, porque a carga raramente passa pelo centro de cisalhamento.) Você vai calcular os eixos principais dessa seção no primeiro exemplo.`,
  },
  sections: [
    {
      title: "Definição e sinal",
      body: `O **produto de inércia** de uma área em relação a um par de eixos x, y é:

$$ I_{xy} = \\int x\\,y\\,dA

- Unidade: comprimento⁴, como o momento de inércia. Mas, ao contrário dele, pode ser **positivo, negativo ou zero**.
- **Sinal:** pedaços nos quadrantes I e III (x e y com o mesmo sinal) contribuem com +; nos quadrantes II e IV, com −. O sinal diz de que lado da "diagonal" a área está concentrada.
- **Simetria:** se um dos eixos é eixo de simetria da figura, I_xy = 0. Para cada pedaço em (x, y) existe outro igual em (−x, y), e os dois se cancelam. A volta não vale: I_xy pode ser zero sem simetria.
- Para qualquer figura, I_xy² ≤ I_x·I_y. É uma boa conferência de contas.

Dois casos para guardar, com a figura no 1º quadrante e um canto na origem:

- Retângulo b × h: I_xy = b²·h²/4.
- Triângulo retângulo de catetos b e h, com o ângulo reto na origem: I_xy = b²·h²/24.`,
      pausa: { pergunta: "Um T tem um eixo de simetria vertical. Quanto vale I_xy nos eixos que passam pelo centroide?", resposta: "Zero. Para cada pedaço em (x, y) há outro igual em (−x, y), e os produtos se cancelam. Basta um dos eixos ser de simetria." },
    },
    {
      title: "Eixos paralelos para o produto",
      body: `O teorema dos eixos paralelos também existe para o produto de inércia:

$$ I_{xy} = \\bar I_{xy} + A\\,d_x\\,d_y

- Ī_xy é o produto em relação aos eixos **centroidais** da figura (paralelos a x e y).
- d_x e d_y são as coordenadas **com sinal** do centroide da figura no sistema x, y.
- Numa figura composta, some as partes, com d_x e d_y de cada parte medidos a partir do centroide da figura composta: Ī_xy = Σ (Ī_xy,i + A_i·d_x,i·d_y,i).
- Retângulos de lados paralelos aos eixos têm Ī_xy,i = 0 (simetria): só sobram os termos A·d_x·d_y.
- O erro típico é esquecer os sinais de d_x e d_y.

Por exemplo, o triângulo retângulo de catetos b e h, em relação aos eixos centroidais: Ī_xy = b²h²/24 − (b·h/2)·(b/3)·(h/3) = −b²·h²/72.`,
    },
    {
      title: "Giro dos eixos",
      body: `Conhecidos I_x, I_y e I_xy, os momentos em relação a eixos u, v girados de **θ** (anti-horário, do eixo x para o eixo u) saem de u = x·cos θ + y·sen θ e v = −x·sen θ + y·cos θ:

$$ I_u = \\dfrac{I_x + I_y}{2} + \\dfrac{I_x - I_y}{2} \\cos 2\\theta - I_{xy} \\operatorname{sen} 2\\theta

$$ I_v = \\dfrac{I_x + I_y}{2} - \\dfrac{I_x - I_y}{2} \\cos 2\\theta + I_{xy} \\operatorname{sen} 2\\theta

$$ I_{uv} = \\dfrac{I_x - I_y}{2} \\operatorname{sen} 2\\theta + I_{xy} \\cos 2\\theta

- I_u + I_v = I_x + I_y para **qualquer** θ: o polar não depende dos eixos.
- I_u é o momento em relação ao eixo u, ou seja, ∫ v² dA.
- Os dois pares de eixos têm de passar pelo mesmo ponto, normalmente o centroide.`,
      pausa: { pergunta: "Os eixos giraram, e I_x = 80 e I_y = 20 viraram I_u = 39. Quanto vale I_v, sem usar a fórmula?", resposta: "61. A soma não muda com o giro: 80 + 20 = 100 = 39 + 61. Serve para conferir qualquer conta de rotação." },
    },
    {
      title: "Eixos principais",
      body: `Os **eixos principais** são aqueles em que o produto de inércia se anula. Neles, I é máximo num eixo e mínimo no outro:

$$ \\tan 2\\theta_p = \\dfrac{-2\\,I_{xy}}{I_x - I_y}

$$ I_{1,2} = \\dfrac{I_x + I_y}{2} \\pm \\sqrt{\\left(\\dfrac{I_x - I_y}{2}\\right)^2 + I_{xy}^2}

- Use **atan2(−2·I_xy, I_x − I_y)** para obter 2θ no quadrante certo. Assim θp fica entre −90° e 90° e é o ângulo do eixo de **I_máx** (I_1).
- O eixo de I_mín é perpendicular a ele (θp ± 90°).
- Se a figura tem um eixo de simetria, ele é principal.
- Se I_x = I_y e I_xy = 0 (quadrado, círculo, hexágono regular...), **todos** os eixos pelo centroide são principais, com o mesmo I.
- I_1 + I_2 = I_x + I_y e I_1·I_2 = I_x·I_y − I_xy².`,
    },
    {
      title: "O círculo de Mohr de inércia",
      body: `Marque num plano (I, I_xy) o ponto A = (I_x, I_xy) e o ponto B = (I_y, −I_xy). O segmento AB é o **diâmetro** de um círculo com:

- centro em ((I_x + I_y)/2, 0);
- raio R = √[((I_x − I_y)/2)² + I_xy²].

Girar os eixos de θ gira o diâmetro de **2θ**, no mesmo sentido: o novo par de pontos, (I_u, I_uv) e (I_v, −I_uv), continua sobre o círculo. Daí:

- I_máx e I_mín são os pontos onde o círculo corta o eixo horizontal: centro ± R.
- Nesses pontos I_uv = 0: são os eixos principais.
- Dá para achar I_u, I_v e I_uv só com a geometria do círculo, sem decorar as fórmulas.

> É o mesmo círculo de Mohr das tensões: tensão, deformação e inércia são tensores simétricos de segunda ordem, e giram da mesma forma.`,
      pausa: { pergunta: "Dois eixos separados por 90° na peça ficam separados por quanto no círculo de Mohr?", resposta: "Por 180°, nas pontas opostas de um diâmetro: no círculo os ângulos dobram. Por isso I_máx e I_mín, que estão a 90° um do outro na peça, aparecem dos dois lados do círculo." },
    },
    {
      title: "Por que importa",
      body: `- **Flexão assimétrica:** se o plano da carga não coincide com um eixo principal, a seção flete também no outro plano. Cantoneiras e perfis Z são os casos típicos.
- **Flambagem:** a coluna flamba em torno do eixo de menor momento de inércia, o eixo principal de I_mín. Quando a seção não tem simetria, é preciso achá-lo.
- **Tabelas de perfis:** as tabelas de cantoneiras trazem I_x, I_y e os momentos principais I_máx e I_mín, justamente porque I_xy ≠ 0.`,
    },
  ],
  workedExamples: [
    {
      statement: `Cantoneira de abas iguais com 10 cm de lado externo e 2 cm de espessura (o mesmo L dos tópicos anteriores, com centroide a 3,22 cm de cada lado externo). Calcule Ī_x, Ī_y e Ī_xy em relação aos eixos centroidais paralelos às abas e, depois, os momentos e os eixos principais.`,
      steps: [
        `**Partes e distâncias ao centroide (3,22; 3,22):** ① aba horizontal 10 × 2, centro em (5; 1): d_x = +1,78 e d_y = −2,22. ② aba vertical 2 × 8, centro em (1; 6): d_x = −2,22 e d_y = +2,78.`,
        `**Ī_x:** ① 10·2³/12 + 20·(−2,22)² = 6,67 + 98,77. ② 2·8³/12 + 16·(2,78)² = 85,33 + 123,46. Total: Ī_x = **314,2 cm⁴**.`,
        `**Ī_y** sai igual, 314,2 cm⁴, pela simetria em relação à diagonal.`,
        `**Ī_xy:** cada retângulo tem Ī_xy,i = 0, então só entram os termos A·d_x·d_y. ① 20·(1,78)·(−2,22) = −79,0. ② 16·(−2,22)·(2,78) = −98,8. Ī_xy = **−177,8 cm⁴**. É negativo: em relação ao centroide, a área está nos quadrantes II e IV.`,
        `**Ângulo principal:** como I_x = I_y, tan 2θp = −2·I_xy/0 vai ao infinito. Com atan2(−2·I_xy, 0) = atan2(+355,6; 0) = +90°, temos θp = **+45°**: o eixo de I_máx é a diagonal de simetria.`,
        `**Momentos principais:** média = 314,2 e R = |I_xy| = 177,8. I_máx = 314,2 + 177,8 = **492,0 cm⁴** (a +45°) e I_mín = 314,2 − 177,8 = **136,4 cm⁴** (a −45°). Conferência: 492,0 + 136,4 = 628,4 = I_x + I_y.`,
      ],
      answer: `Ī_x = Ī_y = 314,2 cm⁴; Ī_xy = −177,8 cm⁴; I_máx = 492,0 cm⁴ a +45°; I_mín = 136,4 cm⁴ a −45°.`,
      porque: { pergunta: "Por que o produto de inércia desta cantoneira é negativo?", resposta: "Porque, vista do centroide, a área está nos quadrantes II e IV: a aba vertical fica à esquerda e acima, e a horizontal, à direita e abaixo. Nos dois lugares x e y têm sinais contrários." },
    },
    {
      statement: `Uma seção tem, em relação a eixos centroidais, I_x = 80 cm⁴, I_y = 20 cm⁴ e I_xy = 30 cm⁴. (a) Calcule I_u, I_v e I_uv para eixos girados de θ = 30° (anti-horário). (b) Ache os momentos principais e o ângulo do eixo de I_máx.`,
      steps: [
        `**Validade:** I_xy² = 900 ≤ I_x·I_y = 1600. Está coerente.`,
        `**Centro e meia diferença:** (I_x + I_y)/2 = 50 e (I_x − I_y)/2 = 30. Para θ = 30°: 2θ = 60°, cos 60° = 0,5 e sen 60° = 0,866.`,
        `**I_u** = 50 + 30·0,5 − 30·0,866 = 50 + 15 − 25,98 = **39,02 cm⁴**.`,
        `**I_v** = 50 − 15 + 25,98 = **60,98 cm⁴**. Soma: 100 = I_x + I_y.`,
        `**I_uv** = 30·0,866 + 30·0,5 = 25,98 + 15 = **40,98 cm⁴**. No círculo: (I_u − 50)² + I_uv² = 10,98² + 40,98² = 1800 = R².`,
        `**Principais:** R = √(30² + 30²) = 42,43, então I_máx = 50 + 42,43 = **92,43 cm⁴** e I_mín = 50 − 42,43 = **7,57 cm⁴**. Produto: 92,43·7,57 = 700 = I_x·I_y − I_xy².`,
        `**Ângulo:** 2θp = atan2(−2·30, 80 − 20) = atan2(−60, 60) = −45°, então θp = **−22,5°** é o eixo de I_máx, e +67,5° o de I_mín.`,
      ],
      answer: `(a) I_u = 39,02; I_v = 60,98; I_uv = 40,98 cm⁴. (b) I_máx = 92,43 e I_mín = 7,57 cm⁴, com θp = −22,5° para I_máx.`,
      porque: { pergunta: "Por que 92,43 é o maior valor possível, para qualquer ângulo?", resposta: "Porque o ponto (I_u, I_uv) só anda em cima do círculo de centro 50 e raio 42,43. O ponto mais à direita dele é 50 + 42,43, e ali I_uv vale zero." },
    },
  ],
  simulation: {
    id: "mohr-inercia",
    prompt: `Antes de mexer: com abas iguais (10 × 10 cm, espessura 2 cm), o produto de inércia I_xy nos eixos horizontal e vertical é positivo, negativo ou nulo? Em que ângulo θ ele deve se anular? O eixo de I máximo é a diagonal de simetria ou a perpendicular a ela? Preveja.

Depois gire os eixos com θ e observe o círculo de Mohr: girar os eixos de θ gira o ponto de 2θ, e I_uv = 0 quando o ponto cai sobre o eixo horizontal. Mude os comprimentos das abas (abas diferentes) e veja o ângulo principal deixar de ser 45°.`,
  },
  historia: {
    marcos: [
      { quando: "1673", titulo: "Um número para um eixo", texto: "No estudo do pêndulo composto, Christiaan Huygens usa a soma das massas vezes a distância ao quadrado. É um número para cada eixo. A pergunta que faltava: se o eixo gira, como o número muda, e em que direção ele é o maior?" },
      { quando: "1765", titulo: "Euler e os eixos principais", texto: "Em *Theoria motus corporum solidorum seu rigidorum*, Leonhard Euler dá nome ao momento de inércia e apresenta os eixos principais. Todo corpo, por mais torto que seja, tem três direções perpendiculares em que ele gira sem tentar mudar de eixo. Numa área plana, são duas." },
      { quando: "1765", titulo: "A Terra balança, prevê Euler", texto: "No mesmo ano, ele aplica a ideia ao planeta. Se o eixo de rotação não coincide com um eixo principal, um vai rodar em volta do outro, com período de cerca de 305 dias, se a Terra for rígida. Era uma previsão, sem nenhuma medida." },
      { quando: "1882", titulo: "Mohr desenha um círculo", texto: "Karl Culmann tinha sido o primeiro a pôr num gráfico as tensões de uma viga. Christian Otto Mohr leva a ideia adiante, e tudo o que acontece ao girar os eixos cabe num círculo. Ele pensava em tensões, mas o desenho serve igual para $I_x$, $I_y$ e $I_{xy}$, porque os três giram pela mesma regra." },
      { quando: "1891", titulo: "Chandler mede o balanço", texto: "Seth Chandler, astrônomo, encontra a oscilação do eixo da Terra. O período real, hoje medido em 433 dias, é maior que o de Euler porque a Terra não é rígida. Um conceito de eixos principais tinha virado observação de telescópio." },
    ],
    alegorias: [
      { titulo: "O carrinho de mercado que puxa para o lado", texto: "Você empurra reto, e o carrinho desvia. Uma viga com perfil em L faz o mesmo: carregada na vertical, ela desce e também anda de lado. Quem mede esse desvio é o produto de inércia. Se a carga for posta na direção de um eixo principal, o desvio some.", ondeFalha: "o carrinho tem uma roda com defeito, e o perfil L não tem defeito nenhum: é a forma dele. E basta girar os eixos para $I_{xy}$ zerar, coisa que não conserta roda." },
      { titulo: "A câmera torta", texto: "Uma foto do horizonte saiu inclinada. Você gira a imagem até a linha ficar reta, e de repente a descrição fica simples: céu em cima, mar embaixo. Achar os eixos principais é girar a régua até a seção ficar *reta* para ela mesma, e o ângulo é o do círculo de Mohr.", ondeFalha: "na foto existe um só jeito certo. Na seção há sempre dois, com 90° entre eles, o do máximo e o do mínimo. E, se $I_x = I_y$ e $I_{xy} = 0$, como no quadrado, qualquer giro serve." },
    ],
  },
  mindmap: {
    label: "Produto de inércia",
    note: "I_xy = ∫ x·y dA: mede a assimetria da área em relação aos eixos.",
    children: [
      {
        label: "Definição e sinal",
        note: "Pode ser positivo, negativo ou zero.",
        children: [
          { label: "Quadrantes I e III: +" },
          { label: "Quadrantes II e IV: −" },
          { label: "Simetria ⇒ I_xy = 0", note: "A volta não vale." },
        ],
      },
      { label: "Steiner", note: "I_xy = Ī_xy + A·d_x·d_y, com os sinais de d_x e d_y." },
      {
        label: "Giro dos eixos",
        note: "Girar os eixos de θ gira o ponto do círculo de 2θ.",
        children: [{ label: "I_u + I_v = I_x + I_y" }, { label: "I_uv = 0 nos principais" }],
      },
      {
        label: "Eixos principais",
        children: [{ label: "tan 2θ = −2I_xy/(I_x−I_y)", note: "Use atan2 para o quadrante." }, { label: "I_máx e I_mín" }],
      },
      {
        label: "Círculo de Mohr",
        note: "Centro (I_x+I_y)/2, raio √[((I_x−I_y)/2)² + I_xy²].",
        children: [{ label: "A(I_x, I_xy) e B(I_y, −I_xy)", note: "Extremos de um diâmetro." }],
      },
      { label: "Por quê", note: "Flexão assimétrica e flambagem em torno do eixo fraco." },
    ],
  },
  commonMistakes: [
    "Esquecer o sinal de d_x ou de d_y no termo A·d_x·d_y do teorema dos eixos paralelos.",
    "Achar que I_xy é sempre positivo, como I_x e I_y: pode ser negativo, e o sinal decide para que lado fica o eixo principal.",
    "Usar atan(y/x) em vez de atan2: perde o quadrante e divide por zero quando I_x = I_y.",
    "Esquecer que o ângulo da equação é 2θp e não θp: falta dividir por 2 no final.",
    "Dizer que o eixo de I_máx é o 'eixo mais comprido' da figura: I_máx é o momento em torno do eixo que deixa a área mais afastada dele (na cantoneira, a diagonal de simetria).",
  ],
  curiosities: [
    "Otto Mohr apresentou o círculo em 1882 para tensões, mas o mesmo círculo serve para deformações e para momentos de inércia: todos são tensores simétricos de segunda ordem e giram pela mesma regra, com ângulo duplo.",
    "Balancear uma roda de carro é fazer o eixo de rotação coincidir com um eixo principal de inércia de massa: a conta é a deste tópico, com dm no lugar de dA. Os contrapesos colocados nas duas bordas do aro anulam o produto de inércia de massa, que de outro modo faria a roda balançar.",
    "O eixo de rotação da Terra não coincide exatamente com um eixo principal de inércia e oscila em torno dele. Euler previu em 1765 um período de cerca de 305 dias para uma Terra rígida; Seth Chandler descobriu a oscilação real em 1891, hoje medida em 433 dias, mais longa porque a Terra não é rígida.",
    "Como I_xy² ≤ I_x·I_y (desigualdade de Cauchy–Schwarz), o I_mín nunca é negativo: o círculo de Mohr de inércia nunca passa da origem para a esquerda.",
  ],
  applications: [
    {
      title: "Cantoneiras e perfis Z",
      text: `As tabelas trazem I_x, I_y, I_máx, I_mín e o ângulo dos eixos principais. Sem eles não dá para dimensionar a flexão assimétrica nem a flambagem dessas seções: a coluna flamba em torno do eixo de I_mín, que numa cantoneira de abas iguais está a 45°.`,
    },
    {
      title: "Terças de telhado",
      text: `Numa água inclinada, os eixos principais da terça acompanham a inclinação, mas o peso e o vento atuam na vertical. A carga se decompõe nos dois eixos principais e a seção flete nos dois planos (flexão oblíqua). O ângulo θ deste tópico é o que liga os dois sistemas.`,
    },
    {
      title: "Máquinas rotativas",
      text: `Em virabrequins, rotores e rodas, o eixo de rotação precisa ser eixo principal de inércia de massa. Quando não é, o produto de inércia de massa gera um binário girante que sacode os mancais; o balanceamento dinâmico é a correção.`,
    },
  ],
  quiz: [
    {
      id: "produto-inercia-q1",
      kind: "mcq",
      nivel: 1,
      prompt: `Se uma figura tem um eixo de simetria e esse eixo é um dos eixos do par (x, y), o produto de inércia I_xy vale:`,
      options: ["Negativo", "Positivo", "Zero", "Depende da área"],
      correct: 2,
      explanation: `Para cada pedaço dA em (x, y) existe outro igual em (−x, y) (se o eixo y é o de simetria), e os produtos x·y se cancelam em pares. A volta não vale: I_xy pode ser zero em figuras sem simetria.`,
    },
    {
      id: "produto-inercia-q2",
      kind: "num",
      nivel: 1,
      prompt: `Retângulo de 6 cm (na direção x) por 4 cm (na direção y), com um canto na origem, no 1º quadrante. Qual o I_xy?`,
      answer: 144,
      tolerance: 0.01,
      unit: "cm⁴",
      explanation: `I_xy = ∫∫ x·y dx dy = (b²/2)·(h²/2) = b²·h²/4 = 36·16/4 = 144 cm⁴. Pelo teorema dos eixos paralelos: Ī_xy (zero, por simetria) + A·d_x·d_y = 24·3·2 = 144.`,
    },
    {
      id: "produto-inercia-q3",
      kind: "num",
      nivel: 2,
      prompt: `Um retângulo de 6 × 4 cm tem o centroide em (−3; +2) cm em relação aos eixos x, y (a figura fica no quadrante II). Qual o I_xy em relação a esses eixos, com sinal?`,
      answer: -144,
      tolerance: 0.01,
      unit: "cm⁴",
      explanation: `Ī_xy = 0 (simetria) e I_xy = A·d_x·d_y = 24·(−3)·(+2) = −144 cm⁴. No quadrante II, x·y < 0. Responder +144 é esquecer o sinal de d_x.`,
    },
    {
      id: "produto-inercia-q4",
      kind: "mcq",
      nivel: 2,
      prompt: `Nos eixos principais de uma seção:`,
      options: [
        "O momento de inércia do eixo menor é zero",
        "I_x é igual a I_y",
        "O produto de inércia é máximo",
        "O produto de inércia é zero, e I é máximo num eixo e mínimo no outro",
      ],
      correct: 3,
      explanation: `Principais são os eixos com I_uv = 0, e neles I assume seus valores extremos. I_x = I_y só acontece em casos especiais (quadrado, círculo). O produto é zero, não máximo, e I_mín só é zero para uma área concentrada numa reta.`,
    },
    {
      id: "produto-inercia-q5",
      kind: "num",
      nivel: 2,
      prompt: `Uma seção tem I_x = 80 cm⁴, I_y = 20 cm⁴ e I_xy = 30 cm⁴. Qual o momento de inércia máximo (principal)?`,
      answer: 92.4264,
      alternativas: ["50 + 30√2", "50 + 30√5", "50 − 30√2", "80"],
      tolerance: 0.01,
      unit: "cm⁴",
      explanation: "I_máx = (80 + 20)/2 + √[((80 − 20)/2)² + 30²] = 50 + √1800 = 50 + 30√2 cm⁴ (≈ 92 cm⁴). Esquecer o I_xy dentro da raiz dá 80, o próprio I_x. Esquecer o /2 da diferença dá 50 + 30√5. Com o sinal de menos na raiz sai o mínimo.",
    },
    {
      id: "produto-inercia-q6",
      kind: "num",
      nivel: 3,
      prompt: `Mesma seção (I_x = 80, I_y = 20 e I_xy = 30 cm⁴). Qual o ângulo θp, entre −90° e 90°, do eixo de I máximo, medido do eixo x (anti-horário positivo)?`,
      answer: -22.5,
      tolerance: 0.01,
      unit: "°",
      explanation: `2θp = atan2(−2·I_xy, I_x − I_y) = atan2(−60, 60) = −45°, então θp = −22,5°. Responder +22,5° é perder o sinal de I_xy; responder 67,5° é o eixo de I mínimo.`,
    },
    {
      id: "produto-inercia-q7",
      kind: "mcq",
      nivel: 3,
      prompt: `Uma cantoneira de abas iguais, com uma aba na vertical e carga vertical no centroide, flete também para o lado. Por quê?`,
      options: [
        "Nos eixos horizontal e vertical I_xy ≠ 0: os eixos principais estão a 45° e a carga não está alinhada com nenhum",
        "Porque I_x é diferente de I_y nessa seção",
        "Porque o centroide fica fora do material",
        "Porque o produto de inércia da cantoneira é sempre positivo",
      ],
      correct: 0,
      explanation: `Numa cantoneira de abas iguais I_x = I_y (então a segunda opção é falsa), mas I_xy ≠ 0: os eixos principais estão a ±45° e a carga vertical se decompõe nos dois. O centroide no vazio não muda nada. E o I_xy dessa seção é negativo na orientação do tópico (positivo se a cantoneira for espelhada), nunca "sempre positivo".`,
    },
    {
      id: "produto-inercia-q8",
      kind: "num",
      nivel: 3,
      prompt: "Uma seção tem I_x = 80, I_y = 20 e I_xy = 30 cm⁴, e o momento máximo é 92,43 cm⁴. Qual é o mínimo?",
      answer: 7.57,
      unit: "cm⁴",
      tolerance: 0.005,
      explanation:
        "I_x + I_y não muda quando os eixos giram, então I_máx + I_mín = 100 e I_mín = 7,57 cm⁴. Tomar o menor dos dois dados, 20, como mínimo esquece que x e y não são os eixos principais: I_xy ≠ 0.",
    },
    {
      id: "produto-inercia-q9",
      kind: "num",
      nivel: 4,
      prompt: "Para a mesma seção (I_x = 80, I_y = 20, I_xy = 30 cm⁴), qual é o I_u de um eixo girado 30° no sentido anti-horário?",
      answer: 39.02,
      unit: "cm⁴",
      tolerance: 0.005,
      explanation:
        "I_u = (I_x + I_y)/2 + (I_x − I_y)/2·cos 2θ − I_xy·sen 2θ = 50 + 30·cos 60° − 30·sen 60° = 50 + 15 − 26 = 39,0 cm⁴. Usar θ no lugar de 2θ dá 61,0. No círculo de Mohr todo giro aparece dobrado.",
    },
    {
      id: "produto-inercia-q10",
      kind: "num",
      nivel: 4,
      prompt: "Um perfil Z tem alma vertical de 2 × 10 cm e duas abas de 6 × 2 cm: a de cima vai para a direita, com centro em (4; 4) cm, e a de baixo, para a esquerda, com centro em (−4; −4) cm. Qual é o Ī_xy?",
      answer: 384,
      unit: "cm⁴",
      tolerance: 0.003,
      explanation:
        "A alma está centrada nos eixos: zero. Cada aba: Ī_xy próprio zero, mais A·x·y = 12 × 4 × 4 = 192, e 12 × (−4) × (−4) = 192. Total: +384 cm⁴. As duas abas ficam em quadrantes de sinal positivo e se somam. Num perfil I as quatro meias abas se cancelam.",
    },
    {
      id: "produto-inercia-q11",
      kind: "num",
      nivel: 5,
      prompt: "Uma seção tem momentos principais de 900 e 100 cm⁴. Num par de eixos girado, I_x = 700 cm⁴. Quanto vale |I_xy| nesses eixos?",
      answer: 346.41,
      alternativas: ["200√3", "200√5", "200", "400"],
      unit: "cm⁴",
      tolerance: 0.003,
      explanation:
        "Círculo de Mohr: centro em 500 e raio 400. O ponto tem abscissa 700, a 200 do centro, e |I_xy| = √(400² − 200²) = √120 000 = 200√3 cm⁴ (≈ 346 cm⁴). Outro caminho é o invariante I_x·I_y − I_xy² = I₁·I₂, com I_y = 300: 210 000 − 90 000 = 120 000, e a raiz é a mesma.",
    },
    {
      id: "produto-inercia-q12",
      kind: "mcq",
      nivel: 5,
      prompt: "Uma barra tem seção em triângulo equilátero. Os eixos centroidais são girados 17° em relação ao eixo de simetria. O produto de inércia nesses eixos é:",
      options: [
        "diferente de zero, porque nenhum dos eixos é de simetria",
        "zero, como em qualquer outro ângulo",
        "zero só porque 17° é pequeno",
        "máximo a 45°, então a 17° é cerca de metade do máximo",
      ],
      correct: 1,
      explanation:
        "O triângulo equilátero tem três eixos de simetria, a 60° um do outro, e todos são principais. O círculo de Mohr só pode ter mais de um par de eixos principais se o raio for zero: I₁ = I₂ e I_xy = 0 em qualquer direção. Eixo de simetria garante I_xy = 0, mas não é a única forma de consegui-lo.",
    },
  ],
  problemIds: ["estatica-eixos-principais", "estatica-girar-eixos", "estatica-produto-composto"],
};
